<?php

namespace App\Support;

use App\Models\ContactSubmission;
use App\Models\Setting;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Sends mail with the SMTP account saved under Site Settings → Email, so the
 * studio can change mail providers without touching the server's .env.
 */
class Mailer
{
    /** @param  array<string, mixed>|null  $overrides unsaved form values (for the test button) */
    public static function configure(?array $overrides = null): bool
    {
        $get = fn (string $key, mixed $default = null) => ($overrides[$key] ?? null) !== null && ($overrides[$key] ?? '') !== ''
            ? $overrides[$key]
            : Setting::get($key, $default);

        $host = (string) $get('smtp_host', '');
        $username = (string) $get('smtp_username', '');
        if ($host === '' || $username === '') {
            return false;
        }

        $encryption = (string) $get('smtp_encryption', 'tls');
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.transport' => 'smtp',
            'mail.mailers.smtp.host' => $host,
            'mail.mailers.smtp.port' => (int) $get('smtp_port', 587),
            'mail.mailers.smtp.scheme' => $encryption === 'ssl' ? 'smtps' : null,
            'mail.mailers.smtp.username' => $username,
            'mail.mailers.smtp.password' => (string) $get('smtp_password', ''),
            'mail.from.address' => (string) $get('mail_from_address', config('mail.from.address')),
            'mail.from.name' => (string) $get('mail_from_name', config('mail.from.name')),
        ]);
        Mail::purge('smtp');

        return true;
    }

    /** Emails the studio inbox (Site Settings → Email → notifications address). Never throws. */
    public static function notifyStudio(string $subject, string $body): void
    {
        $to = (string) Setting::get('mail_to_address', Setting::get('company_email', ''));
        if ($to === '' || ! self::configure()) {
            return;
        }

        try {
            Mail::raw($body, fn ($message) => $message->to($to)->subject($subject));
        } catch (Throwable $exception) {
            Log::warning('Studio notification email failed.', ['subject' => $subject, 'error' => $exception->getMessage()]);
        }
    }

    /**
     * A new inquiry: emails the team (reply goes straight to the visitor) and,
     * when switched on in Site settings → Email, a short confirmation to the
     * visitor. Never throws.
     */
    public static function notifyInquiry(ContactSubmission $s): void
    {
        $to = array_filter(array_map('trim', explode(',', (string) Setting::get('mail_to_address', Setting::get('company_email', '')))));
        if (! self::configure()) {
            return;
        }

        $rows = [
            'Name' => $s->name,
            'Email' => $s->email,
            'Phone' => $s->phone,
            'Company' => $s->company,
            'Area of interest' => $s->interestLabel(),
            'Sent from' => $s->page,
        ];
        $rows = array_filter($rows, fn ($v) => filled($v));
        $e = fn (?string $v) => e((string) $v);
        $html = '<div style="font-family:Arial,sans-serif;color:#404b43;max-width:600px">'
            .'<h2 style="margin:0 0 16px">New website inquiry</h2><table cellpadding="6" style="border-collapse:collapse">'
            .implode('', array_map(fn ($k, $v) => '<tr><td style="font-weight:bold;padding-right:16px">'.$e($k).'</td><td>'.$e($v).'</td></tr>', array_keys($rows), $rows))
            .'</table><h3 style="margin:24px 0 8px">Message</h3><p style="white-space:pre-wrap;margin:0">'.$e($s->message).'</p>'
            .'<p style="margin-top:28px"><a href="'.$e(url('/admin/contact-submissions/'.$s->id)).'">Open in the CMS</a></p></div>';

        if ($to !== []) {
            try {
                Mail::html($html, fn ($m) => $m->to($to)->replyTo($s->email, $s->name)
                    ->subject('New inquiry: '.$s->interestLabel().' from '.$s->name));
            } catch (Throwable $exception) {
                Log::warning('Inquiry notification failed.', ['error' => $exception->getMessage()]);
            }
        }

        if (Setting::get('auto_reply_enabled', false)) {
            $subject = (string) Setting::get('auto_reply_subject', 'Thanks for contacting Natural Wunderz');
            $body = strtr((string) Setting::get('auto_reply_body', "Hi {name},\n\nThank you for reaching out. Our team will get back to you shortly.\n\nNatural Wunderz"), [
                '{name}' => $s->name,
                '{interest}' => $s->interestLabel(),
            ]);
            try {
                Mail::raw($body, fn ($m) => $m->to($s->email, $s->name)->subject($subject));
            } catch (Throwable $exception) {
                Log::warning('Inquiry auto-reply failed.', ['error' => $exception->getMessage()]);
            }
        }
    }
}
