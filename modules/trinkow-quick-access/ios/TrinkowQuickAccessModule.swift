import ExpoModulesCore
import Foundation
import Security

private enum SiriStoreKeys {
  static let keychainService = "com.triworkster.trinkow.siri-auth"
  static let keychainAccount = "session"
  static let apiBaseUrl = "trinkow.siri.apiBaseUrl"
  static let currency = "trinkow.siri.currency"
  static let language = "trinkow.siri.language"
  static let defaultPayment = "trinkow.siri.defaultPayment"
  static let dayStartHour = "trinkow.siri.dayStartHour"
  static let dirty = "trinkow.siri.dirty"
  static let tokenRefreshed = "trinkow.siri.tokenRefreshed"
}

private struct SiriAuthPayload: Codable {
  let accessToken: String
  let refreshToken: String
}

private enum SiriKeychain {
  static func save(_ payload: SiriAuthPayload) {
    guard let data = try? JSONEncoder().encode(payload) else { return }
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: SiriStoreKeys.keychainService,
      kSecAttrAccount as String: SiriStoreKeys.keychainAccount,
    ]
    SecItemDelete(query as CFDictionary)
    var attrs = query
    attrs[kSecValueData as String] = data
    attrs[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    SecItemAdd(attrs as CFDictionary, nil)
  }

  static func read() -> SiriAuthPayload? {
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: SiriStoreKeys.keychainService,
      kSecAttrAccount as String: SiriStoreKeys.keychainAccount,
      kSecReturnData as String: true,
      kSecMatchLimit as String: kSecMatchLimitOne,
    ]
    var item: CFTypeRef?
    guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess,
          let data = item as? Data,
          let payload = try? JSONDecoder().decode(SiriAuthPayload.self, from: data) else {
      return nil
    }
    return payload
  }

  static func clear() {
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: SiriStoreKeys.keychainService,
      kSecAttrAccount as String: SiriStoreKeys.keychainAccount,
    ]
    SecItemDelete(query as CFDictionary)
  }
}

public final class TrinkowQuickAccessModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TrinkowQuickAccess")

    AsyncFunction("syncSiriSession") { (config: [String: Any]) in
      let defaults = UserDefaults.standard
      if let accessToken = config["accessToken"] as? String,
         let refreshToken = config["refreshToken"] as? String,
         !accessToken.isEmpty,
         !refreshToken.isEmpty {
        SiriKeychain.save(SiriAuthPayload(accessToken: accessToken, refreshToken: refreshToken))
      }
      if let apiBaseUrl = config["apiBaseUrl"] as? String, !apiBaseUrl.isEmpty {
        defaults.set(apiBaseUrl, forKey: SiriStoreKeys.apiBaseUrl)
      }
      if let currency = config["currency"] as? String, !currency.isEmpty {
        defaults.set(currency, forKey: SiriStoreKeys.currency)
      }
      if let language = config["language"] as? String, !language.isEmpty {
        defaults.set(language, forKey: SiriStoreKeys.language)
      }
      if let defaultPayment = config["defaultPayment"] as? String, !defaultPayment.isEmpty {
        defaults.set(defaultPayment, forKey: SiriStoreKeys.defaultPayment)
      }
      if let dayStartHour = config["dayStartHour"] as? Int {
        defaults.set(dayStartHour, forKey: SiriStoreKeys.dayStartHour)
      }
    }

    AsyncFunction("clearSiriSession") {
      SiriKeychain.clear()
      let defaults = UserDefaults.standard
      defaults.removeObject(forKey: SiriStoreKeys.dirty)
      defaults.removeObject(forKey: SiriStoreKeys.tokenRefreshed)
    }

    AsyncFunction("consumeSiriSyncState") { () -> [String: Any] in
      let defaults = UserDefaults.standard
      let dirty = defaults.bool(forKey: SiriStoreKeys.dirty)
      let tokenRefreshed = defaults.bool(forKey: SiriStoreKeys.tokenRefreshed)
      if dirty {
        defaults.set(false, forKey: SiriStoreKeys.dirty)
      }
      var result: [String: Any] = [
        "dirty": dirty,
        "tokenRefreshed": tokenRefreshed,
      ]
      if tokenRefreshed {
        defaults.set(false, forKey: SiriStoreKeys.tokenRefreshed)
        if let payload = SiriKeychain.read() {
          result["accessToken"] = payload.accessToken
          result["refreshToken"] = payload.refreshToken
        }
      }
      return result
    }
  }
}
