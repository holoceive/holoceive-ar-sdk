pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        // Only for checking a staged release before it is published: -PholoceiveRepo=<folder with com/holoceive/...>
        providers.gradleProperty("holoceiveRepo").orNull?.let { local ->
            maven(url = uri(local)) { content { includeGroup("com.holoceive") } }
        }
        google()
        mavenCentral()
        maven("https://engine.holoceive.com/maven") { content { includeGroup("com.holoceive") } }
    }
}
rootProject.name = "holoceive-sdk-example"
include(":app")
