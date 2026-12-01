// iOS 16.4+ Siri AppIntents + AppShortcutsProvider dosyasını prebuild sırasında
// ana uygulama target'ına (`Trinkow`) bağlar.
// Kaynak kod `ios/Trinkow/TrinkowSiriIntents.swift` üzerinde yaşar; prebuild
// çalıştırılırsa aynı dosya korunup Xcode projesine eklenir.

const fs = require('node:fs');
const path = require('node:path');

const SIRI_INTENTS_FILE = 'TrinkowSiriIntents.swift';

function withSiriIntentsInXcodeProject(config) {
  const { withXcodeProject, IOSConfig } = require('expo/config-plugins');
  return withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const { platformProjectRoot, projectName } = cfg.modRequest;
    const targetPath = path.join(platformProjectRoot, projectName, SIRI_INTENTS_FILE);
    const filepath = `${projectName}/${SIRI_INTENTS_FILE}`;

    if (fs.existsSync(targetPath) && !project.hasFile(filepath)) {
      const [targetUuid] = IOSConfig.Target.findFirstNativeTarget(project);
      IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
        filepath,
        groupName: projectName,
        project,
        targetUuid,
      });
    }
    return cfg;
  });
}

module.exports = function withIosSiriIntents(config) {
  return withSiriIntentsInXcodeProject(config);
};
