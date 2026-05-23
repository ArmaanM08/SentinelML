class GeminiServiceError(Exception):
    pass


class GeminiConfigurationError(GeminiServiceError):
    pass


class GeminiResponseParseError(GeminiServiceError):
    pass
