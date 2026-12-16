const { withGradleProperties } = require('expo/config-plugins');

/**
 * Keeps the Android release build inside EAS's builder (4 vCPU, 15.6 GB). Production builds 2 to 4 were killed for
 * memory while R8 shrank the app beside the native C++ compiles (R0-013). EAS sets the Gradle heap itself
 * (GRADLE_OPTS: -Xmx4g, parallel on), so this caps what it does not: how many tasks run at once, and the Kotlin
 * compiler daemon, which otherwise copies the 4 GB heap.
 */
const LIMITS = {
  'org.gradle.workers.max': '2',
  'kotlin.daemon.jvmargs': '-Xmx2048m -XX:MaxMetaspaceSize=512m',
};

module.exports = function withGradleLimits(config) {
  return withGradleProperties(config, (cfg) => {
    for (const [key, value] of Object.entries(LIMITS)) {
      const existing = cfg.modResults.find((p) => p.type === 'property' && p.key === key);
      if (existing) existing.value = value;
      else cfg.modResults.push({ type: 'property', key, value });
    }
    return cfg;
  });
};
