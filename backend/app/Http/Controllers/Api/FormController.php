<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactSubmission;
use App\Models\Setting;
use App\Support\Interests;
use App\Support\Mailer;
use App\Support\Visitor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * The website's contact form. It carries an empty honeypot field
 * (`company_website`) that people never see; a submission that fills it is
 * a bot and is quietly accepted without being stored. The route is
 * rate-limited (routes/api.php).
 *
 * Responses use the website's own format: { ok, error?, errors? } with one
 * message per field, so the form can show them next to each field.
 */
class FormController extends Controller
{
    public function contact(Request $request): JsonResponse
    {
        if (filled($request->input('company_website')) || filled($request->input('_gotcha'))) {
            return response()->json(['ok' => true], 201);
        }

        $input = collect($request->only(['name', 'email', 'phone', 'company', 'interest', 'message', 'page']))
            ->map(fn ($v) => is_string($v) ? trim($v) : $v)->all();

        $validator = Validator::make($input, [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:200'],
            'phone' => ['nullable', 'string', 'max:40', 'regex:/^\+?[\d\s().-]{7,22}$/'],
            'company' => ['nullable', 'string', 'max:200'],
            'interest' => ['required', 'string', Rule::in(array_keys(Interests::options()))],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'page' => ['nullable', 'string', 'max:255'],
        ], [
            'name.*' => 'Please enter your name.',
            'email.*' => 'Please enter a valid email address.',
            'phone.*' => 'Please enter a valid phone number.',
            'interest.*' => 'Please choose an area of interest.',
            'message.min' => 'Please tell us a little more (at least 10 characters).',
            'message.max' => 'Message is too long (5,000 characters max).',
            'message.*' => 'Please tell us a little more (at least 10 characters).',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'ok' => false,
                'error' => 'Please check the highlighted fields.',
                'errors' => collect($validator->errors()->toArray())->map(fn ($m) => $m[0])->all(),
            ], 422);
        }

        $data = $validator->validated();
        $submission = ContactSubmission::create($data + [
            'ip_address' => Visitor::ip($request),
            'user_agent' => Str::limit((string) $request->userAgent(), 250, ''),
        ]);

        if (Setting::get('notify_on_contact', true)) {
            dispatch(fn () => Mailer::notifyInquiry($submission))->afterResponse();
        }

        return response()->json(['ok' => true], 201);
    }
}
