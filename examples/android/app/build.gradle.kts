import java.util.Properties

plugins {
    id("com.android.application")
}

val local = Properties().apply { rootProject.file("local.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) } }
fun setting(name: String) = local.getProperty(name) ?: providers.gradleProperty(name).orNull ?: ""

android {
    namespace = "com.example.holoceive.quickstart"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.example.holoceive.quickstart"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
        ndk { abiFilters += "arm64-v8a" }
        buildConfigField("String", "HOLOCEIVE_KEY", "\"${setting("holoceive.key")}\"")
        buildConfigField("String", "HOLOCEIVE_IMAGE_TARGET_ID", "\"${setting("holoceive.imageTargetId")}\"")
        buildConfigField("String", "HOLOCEIVE_OBJECT_ID", "\"${setting("holoceive.objectId")}\"")
        buildConfigField("String", "HOLOCEIVE_COLLECTION_ID", "\"${setting("holoceive.collectionId")}\"")
    }
    buildFeatures { buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("com.holoceive:holoceive-sdk:1.0.1")
    implementation("com.google.ar:core:1.57.0")
}
