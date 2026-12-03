<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** An inquiry from the website's contact form. */
class ContactSubmission extends Model
{
    protected $fillable = [
        'name', 'email', 'phone', 'company', 'interest', 'message', 'page', 'notes', 'status', 'ip_address', 'user_agent',
    ];

    public const STATUSES = [
        'new' => 'New',
        'read' => 'Read',
        'contacted' => 'Contacted',
        'qualified' => 'Qualified',
        'won' => 'Won',
        'lost' => 'Lost',
        'spam' => 'Spam',
        'archived' => 'Archived',
    ];

    /** The visitor-facing label of the "Area of interest" they picked. */
    public function interestLabel(): string
    {
        $options = \App\Support\Interests::options();

        return $options[$this->interest] ?? ($this->interest ?: '—');
    }
}
