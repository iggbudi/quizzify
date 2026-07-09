<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

abstract class BaseEncryptedJob implements ShouldQueue, ShouldBeEncrypted
{
    use Queueable;

    /**
     * Base class for jobs that require payload encryption.
     * Extend this class for any queue job containing sensitive data.
     */
}
