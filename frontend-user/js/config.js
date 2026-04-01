(function() {
    const API_BASE = '/api';
    const DESKTOP_BREAKPOINT = 992;

    const ErrorTypes = {
        NETWORK: 'NETWORK',
        TIMEOUT: 'TIMEOUT',
        SERVER: 'SERVER',
        AUTH: 'AUTH',
        VALIDATION: 'VALIDATION'
    };

    window.AppConfig = {
        API_BASE,
        DESKTOP_BREAKPOINT,
        ErrorTypes
    };
})();
