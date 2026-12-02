<?php

namespace App\Policies;

use App\Models\CustomerFeedback;
use App\Models\User;

class CustomerFeedbackPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('feedback.view');
    }

    public function view(User $user, CustomerFeedback $customerFeedback): bool
    {
        return $user->can('feedback.view');
    }

    public function delete(User $user, CustomerFeedback $customerFeedback): bool
    {
        return $user->can('feedback.delete');
    }
}
