# SathiSarthi Release R8 / ProGuard Rules

# Preserve WebView JavaScript bridge methods exposed by Capacitor plugins
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve Capacitor core bridge, annotations, and plugin classes
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep @com.getcapacitor.annotation.PermissionCallback class * { *; }
-keep @com.getcapacitor.annotation.ActivityCallback class * { *; }
-keep class com.sathisarthi.app.** { *; }

# Keep AndroidX SplashScreen & Webkit integration symbols
-keep class androidx.core.splashscreen.** { *; }
-keep class androidx.webkit.** { *; }

# Silence harmless optional Play Core / SLF4J reflection warnings during R8 shrink
-dontwarn org.slf4j.**
-dontwarn com.google.errorprone.annotations.**
