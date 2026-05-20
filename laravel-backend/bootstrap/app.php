<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Add CORS globally (handles OPTIONS preflight too)
        $middleware->prepend(\App\Http\Middleware\CorsMiddleware::class);

        // Add session to API middleware group (needed for session-based auth)
        $middleware->api(append: [
            \Illuminate\Session\Middleware\StartSession::class,
        ]);

        // Register named middleware aliases
        $middleware->alias([
            'auth.session' => \App\Http\Middleware\AuthSessionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
