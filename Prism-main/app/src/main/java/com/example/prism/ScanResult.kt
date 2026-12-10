package com.example.prism

enum class ThreatLevel {
    SAFE, WARNING, DANGER
}

enum class ScanType {
    URL, PHONE, MESSAGE
}

enum class SubscriptionPlan {
    FREE, PLUS
}

data class ScanResult(
    val id: String,
    val type: ScanType,
    val content: String,
    val threat: ThreatLevel,
    val timestamp: Long = System.currentTimeMillis(),
    val details: String,
    // Why this verdict was given (empty for older/placeholder scans)
    val reasons: List<ScanReason> = emptyList(),
    // ML percentage / notes shown above the reasons in the popup
<<<<<<< HEAD
    val infoLines: List<String> = emptyList(),
    // Which engines ran for a fresh scan (Normal scan always; Premium check = Google). null = not known
    // (older history rows, cached or user-listed results): the popup then shows no engine badges.
    val googleStatus: com.example.prism.scan.GoogleStatus? = null
=======
    val infoLines: List<String> = emptyList()
>>>>>>> e0142cf2ca36b2f9271df54e3d623688c8c95afa
)