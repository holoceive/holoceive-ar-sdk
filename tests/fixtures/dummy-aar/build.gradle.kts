// Builds a DUMMY AAR from api-surface/android for testing the release scripts. It tracks nothing.
plugins {
    id("com.android.library") version "8.11.1"
    id("org.jetbrains.kotlin.android") version "2.2.20"
}
android {
    namespace = "com.holoceive.sdk"
    compileSdk = 35
    defaultConfig { minSdk = 26 }
    sourceSets["main"].java.srcDir("../../../api-surface/android")
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
dependencies { compileOnly("com.google.ar:core:1.57.0") }   // the SDK's ARCore camera (ArCoreCamera) is declared against it
kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
