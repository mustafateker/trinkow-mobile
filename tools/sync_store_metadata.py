#!/usr/bin/env python3
"""
Synchronizes ASO-optimized store metadata for all 11 Trinkow languages:
- 14 iOS Fastlane locales (fastlane/metadata/ios/*)
- 14 Android Fastlane locales (fastlane/metadata/android/*) including changelogs
- Store translation CSVs in assets/store/

Validates all Apple App Store and Google Play character limits, keyword
non-duplication rules, and above-the-fold (first 167 chars) keyword placement.
"""

from __future__ import annotations

import csv
import os
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
IOS_META = ROOT / "fastlane" / "metadata" / "ios"
ANDROID_META = ROOT / "fastlane" / "metadata" / "android"
ASSETS_STORE = ROOT / "assets" / "store"
EULA_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
ANDROID_VERSION_CODE = "26"


def tokenize_words(text: str) -> set[str]:
    return {w.lower() for w in re.findall(r"[^\W_]+", text, flags=re.UNICODE) if len(w) >= 2}


# ---------------------------------------------------------------------------
# 11-LANGUAGE LOCALIZED METADATA DEFINITIONS
# ---------------------------------------------------------------------------
# iOS locales: tr, en-US, en-GB, de-DE, es-ES, es-MX, fr-FR, it, pt-BR, pt-PT, pl, cs, ro, ru
# Android locales: tr-TR, en-US, en-GB, de-DE, es-ES, es-419, fr-FR, it-IT, pt-BR, pt-PT, pl-PL, cs-CZ, ro, ru-RU

IOS_LOCALES: dict[str, dict[str, Any]] = {
    "tr": {
        "name": "Trinkow: Günlük Bütçe, Birikim",
        "subtitle": "Harcama, Gelir Gider & Kumbara",
        "keywords": "tasarruf,para,finans,hesap,abonelik,maaş,fatura,taksit,cüzdan,limit,planlama,rutin,sesli,kontrol,ay",
        "promotional_text": "Günlük bütçenden artan para sabah otomatik kavanozuna düşsün! Siri ile 2 saniyede harcama ekle, bugünkü net limitini gör — banka şifresi yok.",
        "release_notes": (
            "• Yeni Otomatik Bozuk Para Kavanozu: Günlük limitinden artan tutar ertesi sabah kavanozuna otomatik düşer; aşımlarda şeffafça dengelenir.\n"
            "• Sol kenardaki zarif kavanoz çıkıntısına dokunarak hedefini ve birikimini anında gör.\n"
            "• İlk günden özgür deneyim: Onboarding paywall duvarı kaldırıldı, performans iyileştirildi."
        ),
        "description": (
            "Trinkow; günlük bütçe planlama, harcama takip, gelir gider kontrolü ve otomatik birikim kumbarasını tek yerde sunan bankasız finans uygulamasıdır. Bugün güvenle ne kadar harcayabileceğini 10 saniyede gör!\n\n"
            "Klasik bütçe uygulamaları sadece geçmişi gösterir. Trinkow ise bugüne ve birikimine odaklanır. Aylık gelirini, sabit giderlerini (kira, fatura, abonelik, taksit) ve birikim hedefini gir; Trinkow maaş gününe kadar her gün güvenle harcayabileceğin net günlük bütçe limitini otomatik hesaplasın.\n\n"
            "ÖNE ÇIKAN ÖZELLİKLER\n\n"
            "• Otomatik Bozuk Para Kavanozu (Kumbara)\n"
            "Bugün limitinin altında mı kaldın? Ertesi sabah uygulamayı açtığında artan tutar bozuk paralarla kavanozuna otomatik eklenir ve hedefine doğru birikir. Bütçeni aştığında ise fark kavanozdan düşülerek gerçek birikimin şeffaf biçimde korunur.\n\n"
            "• Anlık Günlük Güvenli Harcama Limiti\n"
            "\"Ay sonu nasıl gelecek?\" stresine son ver. Her harcamada bugünün kalan limiti anında güncellenir; sürpriz açıklarla karşılaşmazsın.\n\n"
            "• Siri ve Sesli Harcama Takibi + Widget\n"
            "\"Hey Siri, Trinkow ile harcama ekle\" de ya da Ana Ekran / Kilit Ekranı widget'ından mikrofona dokunup \"Markette kartla 450 lira\" söyle. Tutar, ödeme yöntemi ve kategori 2 saniyede otomatik dolsun.\n\n"
            "• Rutin Tasarrufu ve Harcamasız Gün Serisi\n"
            "Kahve, yemek siparişi veya taksi gibi günlük rutinlerini tanımla; almadığın günlerde tek dokunuşla birikime dönüştür. Suçluluk hissettirmeyen hatırlatmalarla Harcamasız Gün serini koru.\n\n"
            "• Kategori Limitleri, Abonelik ve Taksit Takibi\n"
            "Netflix, Spotify, faturalar ve kredi kartı taksitlerini tek ekranda takip et. Haftalık, aylık ve yıllık grafiklerle paranı nereye harcadığını net gör.\n\n"
            "• %100 Gizli — Banka Hesabı Bağlama Yok\n"
            "Trinkow asla banka şifresi veya kart numarası istemez. Sesli giriş cihaz içinde çalışır, verilerin asla satılmaz. 11 dil, çoklu para birimi, özel gün dönümü (00:00/03:00/06:00) ve veri dışa aktarma desteği sunar.\n\n"
            "Trinkow'u hemen ücretsiz indir, bugünün net limitini öğren ve kavanozunu doldurmaya başla!\n\n"
            "Web Sitesi: https://trinkow.app\n"
            f"Kullanım Koşulları (EULA): {EULA_URL}\n"
            "Gizlilik Politikası: https://trinkow.app/gizlilik\n"
            "Destek: https://trinkow.app/destek"
        ),
        "marketing_url": "https://trinkow.app/?lang=tr",
        "privacy_url": "https://trinkow.app/gizlilik",
        "support_url": "https://trinkow.app/destek",
    },
    "en-US": {
        "name": "Trinkow: Budget & Expense Jar",
        "subtitle": "Daily Money Tracker & Savings",
        "keywords": "spending,finance,planner,bills,wallet,income,payday,limit,subscription,habit,voice,cash,goal,coin",
        "promotional_text": "Unspent daily budget drops into your Coin Jar every morning! Log expenses hands-free with Siri in 2 seconds and see your safe daily limit — zero bank login.",
        "release_notes": (
            "• New Automatic Coin Jar: Leftover daily budget automatically drops into your savings jar the next morning, filling steadily toward your goal.\n"
            "• Tap the sleek left-edge jar tab on Today to check your cumulative jar anytime without cluttering your screen.\n"
            "• Friction-free start: Removed early onboarding paywalls plus faster performance."
        ),
        "description": (
            "Take calm control of your money with Trinkow — the daily budget planner, expense tracker, and automatic savings jar that shows in 10 seconds how much you can safely spend today, with zero bank logins.\n\n"
            "Most finance apps only look backward at past receipts. Trinkow looks forward. Enter your monthly income, fixed bills (rent, utilities, subscriptions, installments), and savings goal — Trinkow calculates your real-time safe daily spending limit until payday.\n\n"
            "KEY FEATURES\n\n"
            "• Automatic Coin Jar (Visual Savings)\n"
            "Spend under your daily limit and watch your leftover money automatically drop into your glass Coin Jar the next morning toward your target. Overspend a bit and Trinkow transparently adjusts your jar so your real savings stay honest.\n\n"
            "• Real-Time Safe Daily Spending Limit\n"
            "Stop guessing whether you can afford lunch or weekend plans. Every expense updates today's remaining budget instantly so month-end surprises disappear.\n\n"
            "• Hands-Free Siri & Voice Expense Logging + Widgets\n"
            "Say \"Add expense in Trinkow\" with Siri or tap the Home / Lock Screen widget and speak naturally (\"$18 lunch by card\"). Amount, payment method, and category fill automatically in 2 seconds.\n\n"
            "• Routine Savings & No-Spend Day Streaks\n"
            "Track takeaway coffee, delivery, or rideshare habits. Skip one and tap once to see unspent money grow into measurable savings while keeping your No-Spend Day streak alive.\n\n"
            "• Analytics, Category Limits & Subscription Tracker\n"
            "See weekly, monthly, and yearly breakdowns, set optional category budgets, and track Netflix, Spotify, rent, and credit card installments in one clean view.\n\n"
            "• 100% Private — Zero Bank Connection Required\n"
            "No bank passwords, open-banking logins, or card numbers ever. On-device speech recognition, 11 languages, multi-currency support, custom day rollover (00:00/03:00/06:00), and full data export.\n\n"
            "Download Trinkow free today — know your safe daily limit in 10 seconds and watch your Coin Jar fill up!\n\n"
            "Website: https://trinkow.app\n"
            f"Terms of Use (EULA): {EULA_URL}\n"
            "Privacy Policy: https://trinkow.app/privacy\n"
            "Support: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "en-GB": {
        "name": "Trinkow: Daily Budget Planner",
        "subtitle": "Spending Tracker & Saving Jar",
        "keywords": "expense,money,manager,bills,wallet,income,payday,limit,subscriptions,cash,finance,coin,piggy,bank,no",
        "promotional_text": "Unspent daily budget drops into your Coin Jar every morning! Log spending hands-free with Siri in 2 seconds and know your safe daily limit — no bank login.",
        "release_notes": (
            "• New Automatic Coin Jar: Leftover daily budget automatically drops into your saving jar each morning, building steadily toward your goal.\n"
            "• Tap the left-edge jar tab on Today to inspect your progress anytime.\n"
            "• Smoother onboarding without early paywalls plus performance improvements."
        ),
        "description": (
            "Take calm control of your finances with Trinkow — the daily budget planner, spending tracker, and automatic saving jar that shows in 10 seconds how much you can safely spend today, without linking your bank.\n\n"
            "Unlike traditional money apps that only review past spending, Trinkow looks ahead. Enter your monthly income, fixed bills (rent, utilities, subscriptions, instalments), and saving goal — Trinkow works out your safe daily spending limit until payday.\n\n"
            "KEY FEATURES\n\n"
            "• Automatic Coin Jar\n"
            "Finish the day under budget and watch your leftover money automatically drop into your glass Coin Jar the next morning. If you overspend, Trinkow transparently adjusts the balance so your savings always reflect reality.\n\n"
            "• Real-Time Safe Daily Spending Limit\n"
            "Every expense updates today's remaining allowance immediately, keeping month-end stress out of sight.\n\n"
            "• Siri & Voice Spending Log + Home/Lock Screen Widgets\n"
            "Say \"Add expense in Trinkow\" or tap the Voice widget and speak naturally (\"£12 lunch by card\"). Amount, payment type, and smart category fill in 2 seconds.\n\n"
            "• Routine Savings & No-Spend Day Streaks\n"
            "Track daily habits like takeaway coffee or delivery and turn skipped purchases into real savings while protecting your streak.\n\n"
            "• Clear Analytics, Category Limits & Bill Reminders\n"
            "Review weekly, monthly, and yearly charts, set category caps, and keep subscriptions and instalments organised in one place.\n\n"
            "• 100% Private — Zero Bank Login Required\n"
            "Never share bank passwords or card numbers. On-device voice recognition, 11 languages, multi-currency support, custom day rollover, and easy data export.\n\n"
            "Download Trinkow free today and see your safe daily limit in 10 seconds!\n\n"
            "Website: https://trinkow.app\n"
            f"Terms of Use (EULA): {EULA_URL}\n"
            "Privacy Policy: https://trinkow.app/privacy\n"
            "Support: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "de-DE": {
        "name": "Trinkow: Haushaltsbuch, Sparen",
        "subtitle": "Ausgaben Tracker & Tagesbudget",
        "keywords": "budget,geld,finanzen,spardose,limit,fixkosten,abo,rechnungen,einnahmen,sparplan,konto,kasse,planer",
        "promotional_text": "Restbudget landet morgens automatisch in deinem Sparglas! Ausgaben per Siri in 2 Sek. erfassen und sicheres Tageslimit sehen — ganz ohne Bank-Login.",
        "release_notes": (
            "• Neues automatisches Sparglas: Was am Tag vom Budget übrig bleibt, fällt am nächsten Morgen automatisch als Münzen in dein Sparglas.\n"
            "• Schlanker Reiter am linken Rand auf Heute für schnellen Blick auf dein Sparziel.\n"
            "• Direkter Start ohne frühe Paywall und spürbar flüssigere Bedienung."
        ),
        "description": (
            "Trinkow ist dein modernes Haushaltsbuch, Ausgaben Tracker und automatisches Sparglas: In 10 Sekunden siehst du, wie viel Geld du heute sicher ausgeben kannst — komplett ohne Bankverbindung.\n\n"
            "Klassische Finanz-Apps zeigen nur die Vergangenheit. Trinkow blickt nach vorn. Gib Einkommen, Fixkosten (Miete, Strom, Abos, Raten) und Sparziel ein — Trinkow berechnet automatisch dein sicheres Tagesbudget bis zum nächsten Gehalt.\n\n"
            "ALLE FUNKTIONEN AUF EINEN BLICK\n\n"
            "• Automatisches Sparglas (Münzglas)\n"
            "Bleibst du heute unter deinem Tageslimit, wandert der Rest am nächsten Morgen automatisch in dein Sparglas und füllt dein Sparziel. Bei Überschreitung wird transparent gegengerechnet.\n\n"
            "• Sicheres Tagesbudget in Echtzeit\n"
            "Jede Ausgabe aktualisiert dein verbleibendes Tageslimit sofort — Schluss mit Überraschungen am Monatsende.\n\n"
            "• Siri, Spracheingabe & Home-/Sperrbildschirm-Widget\n"
            "Sag \"Hey Siri, Ausgabe in Trinkow hinzufügen\" oder tippe aufs Widget und sprich natürlich (\"14 Euro Mittagessen mit Karte\"). Betrag, Zahlungsart und Kategorie werden in 2 Sekunden automatisch erkannt.\n\n"
            "• Routinen-Ersparnis & No-Spend-Day-Serie\n"
            "Erfasse kleine Alltagsroutinen wie Coffee-to-go oder Lieferdienst, spare mit einem Tipp und schütze deine Serie.\n\n"
            "• Analysen, Kategorielimits & Abo-Übersicht\n"
            "Behalte Wochen-, Monats- und Jahresauswertungen, Kategorielimits, Abos und Ratenzahlungen entspannt im Blick.\n\n"
            "• 100 % Privat — Ohne Bank-Login\n"
            "Keine Bankpasswörter, keine Kontoverknüpfung. Spracherkennung auf dem Gerät, 11 Sprachen, mehrere Währungen, individueller Tageswechsel und Datenexport.\n\n"
            "Lade Trinkow jetzt kostenlos herunter, kenne dein Tageslimit in 10 Sekunden und fülle dein Sparglas!\n\n"
            "Website: https://trinkow.app\n"
            f"Nutzungsbedingungen (EULA): {EULA_URL}\n"
            "Datenschutz: https://trinkow.app/privacy\n"
            "Support: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=de",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "es-ES": {
        "name": "Trinkow: Control de Gastos",
        "subtitle": "Presupuesto Diario y Hucha",
        "keywords": "ahorro,dinero,finanzas,gestor,suscripciones,facturas,ingresos,cartera,cuotas,limite,metas,voz,app",
        "promotional_text": "¡Lo que te sobra hoy cae mañana en tu Hucha automática! Añade gastos con Siri en 2 s y ve tu límite diario seguro sin conectar tu banco.",
        "release_notes": (
            "• Nueva Hucha Automática de Monedas: El dinero que no gastas hoy se suma automáticamente a tu hucha la mañana siguiente hacia tu meta.\n"
            "• Pestaña lateral izquierda limpia en Hoy para abrir tu hucha en un toque.\n"
            "• Inicio sin barreras de pago tempranas y mejoras de rendimiento."
        ),
        "description": (
            "Toma el control de tu dinero con Trinkow: app de control de gastos, presupuesto diario y hucha automática de ahorro que te muestra en 10 segundos cuánto puedes gastar hoy con tranquilidad y sin conectar tu banco.\n\n"
            "Otras apps solo miran al pasado. Trinkow mira al presente. Introduce tus ingresos, gastos fijos (alquiler, facturas, suscripciones, cuotas) y objetivo de ahorro: Trinkow calcula tu límite diario real hasta tu próximo sueldo.\n\n"
            "FUNCIONES PRINCIPALES\n\n"
            "• Hucha Automática de Monedas\n"
            "¿Gastaste menos de tu límite hoy? A la mañana siguiente el sobrante cae automáticamente en tu hucha de cristal para acercarte a tu meta. Si te pasas, el ajuste es transparente y real.\n\n"
            "• Límite Diario Seguro en Tiempo Real\n"
            "Cada gasto actualiza al instante tu saldo seguro del día para llegar a fin de mes sin sobresaltos.\n\n"
            "• Gastos por Voz con Siri y Widgets\n"
            "Di \"Añadir gasto en Trinkow\" a Siri o toca el widget y habla con naturalidad (\"12 euros comida con tarjeta\"). Importe, método de pago y categoría se rellenan en 2 segundos.\n\n"
            "• Ahorro en Rutinas y Racha de Días Sin Gasto\n"
            "Convierte cafés o envíos evitados en ahorro real con un toque y mantén viva tu racha con recordatorios positivos.\n\n"
            "• Gráficos Claros, Límites por Categoría y Suscripciones\n"
            "Revisa estadísticas semanales, mensuales y anuales y controla suscripciones y pagos a plazos en un solo lugar.\n\n"
            "• 100 % Privada — Sin Contraseñas Bancarias\n"
            "Nunca pedimos acceso bancario ni tarjetas. Reconocimiento de voz local, 11 idiomas, varias divisas y exportación de datos.\n\n"
            "¡Descarga Trinkow gratis ahora, descubre tu límite diario en 10 segundos y llena tu hucha!\n\n"
            "Web: https://trinkow.app\n"
            f"Términos de uso (EULA): {EULA_URL}\n"
            "Privacidad: https://trinkow.app/privacy\n"
            "Soporte: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=es",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "es-MX": {
        "name": "Trinkow: Control de Gastos",
        "subtitle": "Presupuesto, Dinero y Alcancía",
        "keywords": "ahorro,diario,gestor,finanzas,quincena,billetera,suscripciones,facturas,ingresos,meses,limite,meta",
        "promotional_text": "¡Lo que te sobra hoy cae mañana en tu Alcancía automática! Registra gastos con Siri en 2 s y ve tu límite diario sin ligar tu banco.",
        "release_notes": (
            "• Nueva Alcancía Automática de Monedas: Lo que ahorras de tu límite diario cae automáticamente en tu frasco a la mañana siguiente rumbo a tu meta.\n"
            "• Pestaña lateral discreta en Hoy para revisar tu alcancía al instante.\n"
            "• Experiencia más fluida sin pantallas de pago al inicio."
        ),
        "description": (
            "Organiza tu quincena con Trinkow: la app de control de gastos, presupuesto diario y alcancía automática que te dice en 10 segundos cuánto puedes gastar hoy con calma y sin conectar cuentas bancarias.\n\n"
            "Ingresa tus ingresos, gastos fijos (renta, servicios, suscripciones, meses sin intereses) y tu meta de ahorro: Trinkow calcula tu límite diario seguro hasta tu próximo pago.\n\n"
            "FUNCIONES CLAVE\n\n"
            "• Alcancía Automática de Monedas\n"
            "Si hoy gastas menos de tu límite, a la mañana siguiente el sobrante entra solo a tu alcancía hacia tu objetivo. Si excedes el límite, se ajusta con claridad.\n\n"
            "• Límite Diario en Tiempo Real\n"
            "Cada gasto actualiza al momento tu margen del día para evitar apuros antes de la quincena.\n\n"
            "• Registro por Voz con Siri y Widgets\n"
            "Di \"Agregar gasto en Trinkow\" o usa el widget y habla normal (\"180 pesos comida con tarjeta\"). Todo se clasifica en 2 segundos.\n\n"
            "• Ahorro de Rutinas y Racha Sin Gastos\n"
            "Registra cafés o antojos que decidiste evitar y ve crecer tu ahorro real mientras cuidas tu racha.\n\n"
            "• Gráficas, Límites por Categoría y Suscripciones\n"
            "Controla gastos semanales, mensuales y anuales, suscripciones y pagos a meses en un solo lugar.\n\n"
            "• 100 % Privada — Sin Claves Bancarias\n"
            "Sin acceso a tu banco ni números de tarjeta. Voz en el dispositivo, 11 idiomas, varias monedas y exportación de datos.\n\n"
            "¡Descarga Trinkow gratis hoy y descubre cuánto puedes gastar seguro en 10 segundos!\n\n"
            "Web: https://trinkow.app\n"
            f"Términos de uso (EULA): {EULA_URL}\n"
            "Privacidad: https://trinkow.app/privacy\n"
            "Soporte: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=es",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "fr-FR": {
        "name": "Trinkow: Budget & Dépenses",
        "subtitle": "Suivi Argent, Épargne & Limite",
        "keywords": "quotidien,tirelire,finances,gestion,abonnements,factures,revenus,salaire,portefeuille,voix,plan,but",
        "promotional_text": "Votre budget non dépensé tombe chaque matin dans votre Tirelire ! Ajoutez vos dépenses avec Siri en 2 s et voyez votre limite du jour sans banque.",
        "release_notes": (
            "• Nouvelle Tirelire Automatique : Ce qu'il reste de votre budget du jour tombe automatiquement dans votre bocal le lendemain matin.\n"
            "• Onglet discret sur le bord gauche pour consulter votre objectif en un geste.\n"
            "• Démarrage libre sans paywall immédiat et performances améliorées."
        ),
        "description": (
            "Prenez le contrôle de votre argent avec Trinkow : suivi des dépenses, budget quotidien et tirelire d'épargne automatique qui indique en 10 secondes combien vous pouvez dépenser aujourd'hui sans relier votre banque.\n\n"
            "Contrairement aux apps qui regardent uniquement le passé, Trinkow éclaire votre journée. Indiquez vos revenus, charges fixes (loyer, factures, abonnements, mensualités) et objectif d'épargne : Trinkow calcule votre limite quotidienne sûre jusqu'à la prochaine paie.\n\n"
            "FONCTIONNALITÉS PRINCIPALES\n\n"
            "• Tirelire Automatique à Pièces\n"
            "Restez sous votre limite du jour et regardez l'excédent tomber automatiquement dans votre bocal le lendemain matin vers votre objectif. En cas de dépassement, le solde s'ajuste en toute transparence.\n\n"
            "• Limite Quotidienne en Temps Réel\n"
            "Chaque dépense met à jour instantanément votre reste à dépenser du jour pour finir le mois sereinement.\n\n"
            "• Ajout Vocal avec Siri & Widgets\n"
            "Dites \"Ajouter une dépense dans Trinkow\" ou touchez le widget (\"15 euros déjeuner carte\"). Montant, paiement et catégorie se remplissent en 2 secondes.\n\n"
            "• Épargne sur Routines & Série Sans Dépense\n"
            "Transformez les cafés ou livraisons évités en économies concrètes en un geste et protégez votre série.\n\n"
            "• Analyses Claires, Plafonds & Abonnements\n"
            "Suivez vos graphiques hebdomadaires, mensuels et annuels, vos plafonds par catégorie et vos abonnements au même endroit.\n\n"
            "• 100 % Privé — Aucune Connexion Bancaire\n"
            "Jamais de mot de passe bancaire ni de carte. Voix traitée sur l'appareil, 11 langues, multi-devises et export des données.\n\n"
            "Téléchargez Trinkow gratuitement dès maintenant et découvrez votre limite du jour en 10 secondes !\n\n"
            "Site : https://trinkow.app\n"
            f"Conditions d'utilisation (EULA) : {EULA_URL}\n"
            "Confidentialité : https://trinkow.app/privacy\n"
            "Support : https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=fr",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "it": {
        "name": "Trinkow: Budget & Spese",
        "subtitle": "Gestione Soldi e Risparmio",
        "keywords": "giornaliero,salvadanaio,finanze,conto,abbonamenti,bollette,stipendio,entrate,portafoglio,rate,limite",
        "promotional_text": "Il budget non speso finisce ogni mattina nel tuo Salvadanaio automatico! Registra spese con Siri in 2 s e scopri il limite di oggi senza banca.",
        "release_notes": (
            "• Nuovo Salvadanaio Automatico: Ciò che risparmi dal limite giornaliero cade automaticamente nel barattolo la mattina seguente verso il tuo obiettivo.\n"
            "• Linguetta laterale pulita su Oggi per controllare il risparmio con un tocco.\n"
            "• Avvio senza paywall iniziale e prestazioni migliorate."
        ),
        "description": (
            "Gestisci i tuoi soldi con serenità grazie a Trinkow: gestione spese, budget giornaliero e salvadanaio automatico di risparmio che ti mostra in 10 secondi quanto puoi spendere oggi senza collegare la banca.\n\n"
            "Inserisci entrate, spese fisse (affitto, bollette, abbonamenti, rate) e obiettivo di risparmio: Trinkow calcola in automatico il tuo limite giornaliero sicuro fino al prossimo stipendio.\n\n"
            "FUNZIONI PRINCIPALI\n\n"
            "• Salvadanaio Automatico a Monete\n"
            "Resta sotto il limite di oggi e la mattina seguente il residuo si aggiunge da solo al tuo salvadanaio di vetro verso l'obiettivo. Se sfori, il saldo si riequilibra in modo trasparente.\n\n"
            "• Limite Giornaliero in Tempo Reale\n"
            "Ogni spesa aggiorna subito il budget residuo della giornata per arrivare a fine mese senza stress.\n\n"
            "• Spese con Siri, Voce e Widget\n"
            "Di' \"Aggiungi spesa su Trinkow\" o usa il widget (\"12 euro pranzo carta\"). Importo, pagamento e categoria si compilano in 2 secondi.\n\n"
            "• Risparmio sulle Routine e Serie Giorni Senza Spese\n"
            "Trasforma caffè o consegne evitate in risparmi concreti con un tocco e proteggi la tua serie.\n\n"
            "• Grafici, Limiti per Categoria e Abbonamenti\n"
            "Analizza spese settimanali, mensili e annuali e tieni sotto controllo abbonamenti e rate in un'unica schermata.\n\n"
            "• 100 % Privata — Senza Accesso Bancario\n"
            "Nessuna password bancaria o numero di carta. Voce elaborata sul dispositivo, 11 lingue, multivaluta ed esportazione dati.\n\n"
            "Scarica Trinkow gratis ora e scopri il tuo limite sicuro di oggi in 10 secondi!\n\n"
            "Sito web: https://trinkow.app\n"
            f"Termini d'uso (EULA): {EULA_URL}\n"
            "Privacy: https://trinkow.app/privacy\n"
            "Supporto: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=it",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "pt-BR": {
        "name": "Trinkow: Controle de Gastos",
        "subtitle": "Orçamento Diário e Cofrinho",
        "keywords": "economia,dinheiro,financas,poupanca,despesas,assinaturas,contas,salario,parcelas,carteira,limite,voz",
        "promotional_text": "O que sobra do seu limite diário cai amanhã no seu Cofrinho automático! Registre gastos com a Siri em 2 s sem conectar banco.",
        "release_notes": (
            "• Novo Cofrinho Automático de Moedas: O valor economizado do seu limite diário entra automaticamente no pote na manhã seguinte rumo à sua meta.\n"
            "• Aba discreta na lateral esquerda em Hoje para ver seu saldo acumulado com um toque.\n"
            "• Início livre sem paywall logo de cara e melhorias de desempenho."
        ),
        "description": (
            "Organize sua vida financeira com o Trinkow: controle de gastos, orçamento diário e cofrinho automático de economia que mostra em 10 segundos quanto você pode gastar hoje com segurança, sem conectar banco.\n\n"
            "Informe sua renda mensal, contas fixas (aluguel, luz, assinaturas, parcelas) e meta de economia: o Trinkow calcula automaticamente seu limite diário seguro até o próximo pagamento.\n\n"
            "PRINCIPAIS RECURSOS\n\n"
            "• Cofrinho Automático de Moedas\n"
            "Gastou menos que o limite hoje? Na manhã seguinte a sobra cai automaticamente no seu pote de vidro rumo à sua meta. Se passar do limite, o ajuste é transparente.\n\n"
            "• Limite Diário Seguro em Tempo Real\n"
            "Cada gasto atualiza na hora quanto ainda resta hoje, evitando apertos no fim do mês.\n\n"
            "• Registro por Voz com Siri e Widgets\n"
            "Diga \"Adicionar gasto no Trinkow\" ou toque no widget (\"35 reais almoço no cartão\"). Valor, pagamento e categoria preenchem em 2 segundos.\n\n"
            "• Economia em Rotinas e Sequência Sem Gastos\n"
            "Transforme cafés ou delivery evitados em economia real com um toque e proteja sua sequência.\n\n"
            "• Gráficos, Limites por Categoria e Parcelas\n"
            "Acompanhe análises semanais, mensais e anuais, assinaturas e compras parceladas em um só lugar.\n\n"
            "• 100 % Privado — Sem Senha Bancária\n"
            "Nunca pedimos acesso ao banco ou número do cartão. Voz processada no aparelho, 11 idiomas, várias moedas e exportação de dados.\n\n"
            "Baixe o Trinkow grátis agora e descubra seu limite diário seguro em 10 segundos!\n\n"
            "Site: https://trinkow.app\n"
            f"Termos de Uso (EULA): {EULA_URL}\n"
            "Privacidade: https://trinkow.app/privacy\n"
            "Suporte: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=pt",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "pt-PT": {
        "name": "Trinkow: Orçamento e Despesas",
        "subtitle": "Controlo Gastos & Mealheiro",
        "keywords": "poupanca,dinheiro,financas,diario,subscricoes,contas,salario,prestacoes,carteira,limite,meta,voz,app",
        "promotional_text": "O que poupa do limite diário cai amanhã no seu Mealheiro automático! Registe despesas com a Siri em 2 s sem ligar o banco.",
        "release_notes": (
            "• Novo Mealheiro Automático de Moedas: O valor que sobra do seu limite diário entra automaticamente no frasco na manhã seguinte rumo ao seu objetivo.\n"
            "• Separador discreto à esquerda em Hoje para ver o mealheiro num toque.\n"
            "• Experiência inicial sem paywall imediato e melhorias de fluidez."
        ),
        "description": (
            "Controle as suas finanças com o Trinkow: gestão de despesas, orçamento diário e mealheiro automático de poupança que mostra em 10 segundos quanto pode gastar hoje com tranquilidade, sem ligar a conta bancária.\n\n"
            "Introduza o rendimento mensal, despesas fixas (renda, faturas, subscrições, prestações) e objetivo de poupança: o Trinkow calcula automaticamente o seu limite diário seguro até ao próximo salário.\n\n"
            "FUNCIONALIDADES PRINCIPAIS\n\n"
            "• Mealheiro Automático de Moedas\n"
            "Ficou abaixo do limite hoje? Na manhã seguinte a sobra cai automaticamente no seu mealheiro rumo à sua meta. Se exceder, o saldo ajusta-se com transparência.\n\n"
            "• Limite Diário em Tempo Real\n"
            "Cada despesa atualiza de imediato o orçamento disponível do dia para evitar surpresas no fim do mês.\n\n"
            "• Registo por Voz com Siri e Widgets\n"
            "Diga \"Adicionar despesa no Trinkow\" ou use o widget (\"12 euros almoço cartão\"). Montante, pagamento e categoria ficam prontos em 2 segundos.\n\n"
            "• Poupança em Rotinas e Série Sem Gastos\n"
            "Transforme cafés ou entregas evitadas em poupança visível num toque e mantenha a sua série.\n\n"
            "• Análises, Limites por Categoria e Subscrições\n"
            "Consulte gráficos semanais, mensais e anuais e organize subscrições e prestações num só ecrã.\n\n"
            "• 100 % Privado — Sem Acesso Bancário\n"
            "Nunca pede palavras-passe bancárias nem cartões. Reconhecimento de voz no dispositivo, 11 idiomas, várias moedas e exportação de dados.\n\n"
            "Descarregue o Trinkow grátis hoje e conheça o seu limite diário em 10 segundos!\n\n"
            "Site: https://trinkow.app\n"
            f"Termos de Utilização (EULA): {EULA_URL}\n"
            "Privacidade: https://trinkow.app/privacy\n"
            "Suporte: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=pt",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "pl": {
        "name": "Trinkow: Budżet i Wydatki",
        "subtitle": "Dzienny Limit i Skarbonka",
        "keywords": "oszczedzanie,pieniadze,finanse,kontrola,subskrypcje,rachunki,portfel,dochody,raty,plan,cel,glos,app",
        "promotional_text": "Niewydany budżet codziennie rano sam wpada do Twojej Skarbonki! Dodawaj wydatki przez Siri w 2 s i sprawdź dzienny limit bez logowania do banku.",
        "release_notes": (
            "• Nowa Automatyczna Skarbonka: Nadwyżka z dziennego limitu następnego ranka sama wpada do słoika z monetami, przybliżając Cię do celu.\n"
            "• Dyskretna zakładka po lewej stronie ekranu Dzisiaj otwiera skarbonkę jednym dotknięciem.\n"
            "• Swobodny start bez wczesnego paywalla i szybsze działanie aplikacji."
        ),
        "description": (
            "Zapanuj nad finansami z Trinkow — aplikacją do budżetu domowego, kontroli wydatków i automatycznego oszczędzania, która w 10 sekund pokazuje, ile możesz dziś bezpiecznie wydać bez łączenia banku.\n\n"
            "Wpisz miesięczny dochód, stałe rachunki (czynsz, subskrypcje, raty) i cel oszczędnościowy, a Trinkow codziennie obliczy bezpieczny dzienny limit aż do kolejnej wypłaty.\n\n"
            "NAJWAŻNIEJSZE FUNKCJE\n\n"
            "• Automatyczna Skarbonka (Słoik z Monetami)\n"
            "Wydasz dziś mniej niż limit? Następnego ranka reszta automatycznie wpada do Twojej skarbonki i przybliża Cię do celu. Przy przekroczeniu limitu saldo koryguje się przejrzyście.\n\n"
            "• Dzienny Limit Wydatków na Żywo\n"
            "Każdy wpis od razu aktualizuje kwotę na dziś, dzięki czemu koniec miesiąca przestaje stresować.\n\n"
            "• Dodawanie Głosem przez Siri i Widżety\n"
            "Powiedz Siri lub stuknij widżet i dodaj wydatek w 2 sekundy (\"45 zł zakupy kartą\"). Kwota, płatność i kategoria uzupełniają się automatycznie.\n\n"
            "• Oszczędzanie na Nawykach i Seria Dni bez Wydatków\n"
            "Zamieniaj pominiętą kawę czy dostawę w realne oszczędności jednym kliknięciem i chroń swoją serię.\n\n"
            "• Wykresy, Limity Kategorii i Subskrypcje\n"
            "Przeglądaj podsumowania tygodniowe, miesięczne i roczne oraz pilnuj rachunków i rat w jednym miejscu.\n\n"
            "• 100% Prywatności — Bez Logowania do Banku\n"
            "Nigdy nie podajesz haseł bankowych ani numeru karty. Rozpoznawanie mowy na urządzeniu, 11 języków, wiele walut i eksport danych.\n\n"
            "Pobierz Trinkow za darmo i poznaj swój bezpieczny limit na dziś w 10 sekund!\n\n"
            "Strona: https://trinkow.app\n"
            f"Warunki (EULA): {EULA_URL}\n"
            "Prywatność: https://trinkow.app/privacy\n"
            "Wsparcie: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=pl",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "cs": {
        "name": "Trinkow: Rozpočet a Výdaje",
        "subtitle": "Denní Limit a Spoření Peněz",
        "keywords": "sledovani,pokladnicka,finance,ucet,predplatne,faktury,prijmy,penezenka,splatky,plan,cil,uspory,hlas",
        "promotional_text": "Ušetřený denní limit spadne ráno sám do tvé Pokladničky! Zadávej výdaje přes Siri za 2 s a zjisti dnešní bezpečný limit bez napojení na banku.",
        "release_notes": (
            "• Nová Automatická Pokladnička: Co dnes neutratíš z denního limitu, přibude příští ráno samo do tvé sklenice na mince směrem k cíli.\n"
            "• Čistá boční záložka vlevo na obrazovce Dnes otevře pokladničku jedním klepnutím.\n"
            "• Volný start bez úvodního paywallu a plynulejší chod aplikace."
        ),
        "description": (
            "Měj své finance v klidu pod kontrolou s Trinkow — aplikací pro denní rozpočet, sledování výdajů a automatické spoření, která během 10 sekund ukáže, kolik můžeš dnes bezpečně utratit bez připojení banky.\n\n"
            "Zadej měsíční příjem, pevné výdaje (nájem, účty, předplatné, splátky) a cíl spoření — Trinkow automaticky vypočítá bezpečný denní limit až do další výplaty.\n\n"
            "HLAVNÍ FUNKCE\n\n"
            "• Automatická Pokladnička (Sklenice na Mince)\n"
            "Zůstaneš dnes pod limitem? Další ráno se zbytek automaticky přidá do tvé pokladničky a přiblíží tě k cíli. Při překročení se zůstatek férově dorovná.\n\n"
            "• Denní Bezpečný Limit v Reálném Čase\n"
            "Každý výdaj okamžitě upraví dnešní zůstatek, takže konec měsíce tě nepřekvapí.\n\n"
            "• Hlasové Zadávání přes Siri a Widgety\n"
            "Řekni Siri nebo klepni na widget a nadiktuj výdaj za 2 sekundy (\"180 Kč oběd kartou\"). Částka, platba i kategorie se doplní samy.\n\n"
            "• Úspory z Rutin a Série Dnů bez Útrat\n"
            "Proměň vynechanou kávu nebo rozvoz ve skutečné úspory jedním klepnutím a drž si sérii.\n\n"
            "• Přehledné Grafy, Limity Kategorií a Předplatné\n"
            "Sleduj týdenní, měsíční i roční přehledy a měj předplatné a splátky na jednom místě.\n\n"
            "• 100 % Soukromí — Bez Přihlášení do Banky\n"
            "Žádná bankovní hesla ani čísla karet. Rozpoznávání hlasu v zařízení, 11 jazyků, více měn a export dat.\n\n"
            "Stáhni si Trinkow zdarma a zjisti svůj bezpečný denní limit během 10 sekund!\n\n"
            "Web: https://trinkow.app\n"
            f"Podmínky (EULA): {EULA_URL}\n"
            "Soukromí: https://trinkow.app/privacy\n"
            "Podpora: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=cs",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "ro": {
        "name": "Trinkow: Buget și Cheltuieli",
        "subtitle": "Limită Zilnică & Economii",
        "keywords": "bani,pusculita,finante,evidenta,abonamente,facturi,venituri,salariu,portofel,rate,plan,obiectiv,voce",
        "promotional_text": "Ce rămâne din bugetul zilnic intră dimineața automat în Pușculița ta! Adaugă cheltuieli cu Siri în 2 s și vezi limita sigură fără bancă.",
        "release_notes": (
            "• Pușculiță Automată Nouă: Suma rămasă din limita zilnică intră automat dimineața în borcanul tău cu monede, apropiindu-te de obiectiv.\n"
            "• Tab discret pe marginea stângă în Azi pentru a deschide pușculița dintr-o atingere.\n"
            "• Început liber fără paywall imediat și performanță îmbunătățită."
        ),
        "description": (
            "Preia controlul banilor tăi cu Trinkow — aplicația de buget zilnic, evidența cheltuielilor și economii automate care îți arată în 10 secunde cât poți cheltui în siguranță azi, fără conectare la bancă.\n\n"
            "Introdu venitul lunar, cheltuielile fixe (chirie, facturi, abonamente, rate) și ținta de economii, iar Trinkow calculează automat limita zilnică sigură până la următorul salariu.\n\n"
            "FUNCȚII PRINCIPALE\n\n"
            "• Pușculiță Automată cu Monede\n"
            "Ai rămas sub limita de azi? Dimineața următoare diferența se adaugă automat în borcanul tău de economii. Dacă depășești, soldul se ajustează transparent.\n\n"
            "• Limită Zilnică Sigură în Timp Real\n"
            "Fiecare cheltuială actualizează imediat bugetul rămas pentru azi, fără stres la final de lună.\n\n"
            "• Cheltuieli prin Voce cu Siri și Widgeturi\n"
            "Spune-i lui Siri sau atinge widgetul și dictează natural (\"45 lei prânz cu cardul\"). Suma, metoda de plată și categoria se completează în 2 secunde.\n\n"
            "• Economii din Rutine și Serie Zile Fără Cheltuieli\n"
            "Transformă cafelele sau comenzile evitate în economii reale dintr-o atingere și păstrează-ți seria.\n\n"
            "• Grafice, Limite pe Categorii și Abonamente\n"
            "Urmărește rapoarte săptămânale, lunare și anuale și ține abonamentele și ratele într-un singur loc.\n\n"
            "• 100% Privat — Fără Parole Bancare\n"
            "Fără conectare la contul bancar sau numere de card. Recunoaștere vocală pe dispozitiv, 11 limbi, mai multe valute și export de date.\n\n"
            "Descarcă Trinkow gratuit acum și află limita ta zilnică sigură în 10 secunde!\n\n"
            "Site: https://trinkow.app\n"
            f"Termeni (EULA): {EULA_URL}\n"
            "Confidențialitate: https://trinkow.app/privacy\n"
            "Suport: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=ro",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
    "ru": {
        "name": "Trinkow: Бюджет и Расходы",
        "subtitle": "Дневной Лимит и Копилка",
        "keywords": "учет,деньги,финансы,накопления,экономия,подписки,счета,доходы,кошелек,рассрочка,цель,траты,голос",
        "promotional_text": "Остаток дневного лимита утром сам попадает в Копилку! Добавляйте траты через Siri за 2 с и знайте безопасный лимит на сегодня без банка.",
        "release_notes": (
            "• Новая Автоматическая Копилка: Остаток от дневного лимита следующим утром сам пополняет банку с монетами на пути к вашей цели.\n"
            "• Аккуратный язычок слева на экране «Сегодня» открывает копилку в одно касание.\n"
            "• Свободный старт без раннего пейволла и ускорение работы приложения."
        ),
        "description": (
            "Управляйте деньгами спокойно с Trinkow — приложением для учёта расходов, дневного бюджета и автоматической копилки, которое за 10 секунд показывает, сколько можно безопасно потратить сегодня без подключения банка.\n\n"
            "Укажите ежемесячный доход, обязательные платежи (аренда, счета, подписки, рассрочки) и цель накоплений — Trinkow автоматически рассчитает безопасный дневной лимит до следующей зарплаты.\n\n"
            "ГЛАВНЫЕ ВОЗМОЖНОСТИ\n\n"
            "• Автоматическая Копилка с Монетами\n"
            "Уложились в лимит сегодня? Следующим утром остаток сам упадёт в вашу стеклянную копилку, приближая цель. При перерасходе баланс прозрачно корректируется.\n\n"
            "• Безопасный Дневной Лимит в Реальном Времени\n"
            "Каждая трата сразу обновляет остаток на сегодня — без неприятных сюрпризов в конце месяца.\n\n"
            "• Голосовой Ввод через Siri и Виджеты\n"
            "Попросите Siri или нажмите виджет и продиктуйте трату за 2 секунды («450 обед картой»). Сумма, способ оплаты и категория определятся сами.\n\n"
            "• Экономия на Привычках и Серия Дней без Трат\n"
            "Превращайте пропущенный кофе или доставку в реальные накопления одним касанием и берегите серию.\n\n"
            "• Аналитика, Лимиты по Категориям и Подписки\n"
            "Изучайте графики за неделю, месяц и год и держите все подписки и рассрочки на одном экране.\n\n"
            "• 100% Приватность — Без Доступа к Банку\n"
            "Никаких банковских паролей и номеров карт. Распознавание речи на устройстве, 11 языков, мультивалютность и экспорт данных.\n\n"
            "Скачайте Trinkow бесплатно и узнайте свой безопасный лимит на сегодня за 10 секунд!\n\n"
            "Сайт: https://trinkow.app\n"
            f"Условия (EULA): {EULA_URL}\n"
            "Конфиденциальность: https://trinkow.app/privacy\n"
            "Поддержка: https://trinkow.app/support"
        ),
        "marketing_url": "https://trinkow.app/?lang=ru",
        "privacy_url": "https://trinkow.app/privacy",
        "support_url": "https://trinkow.app/support",
    },
}


# Android locales: title <= 30, short_description <= 80, full_description <= 4000 (top keyword in first 167 chars), changelog <= 500
ANDROID_LOCALES: dict[str, dict[str, str]] = {
    "tr-TR": {
        "title": "Trinkow: Harcama & Birikim",
        "short_description": "Günlük bütçe planlama, gider takip ve otomatik kumbara. Banka şifresi olmadan.",
        "must_in_167": "birikim",
        "full_description": (
            "Trinkow; günlük bütçe planlama, harcama takip, gider takip ve otomatik birikim kumbarası sunan bankasız finans uygulamasıdır. Bugünkü net limitini 10 saniyede gör!\n\n"
            "Klasik gelir gider takibi uygulamaları sadece geçmişte ne harcadığını gösterir. Trinkow ise bugüne ve birikimine odaklanır. Aylık gelirini, sabit giderlerini (kira, fatura, abonelik, taksit) ve birikim hedefini gir; Trinkow maaş gününe kadar her gün güvenle harcayabileceğin net günlük bütçe limitini otomatik hesaplasın.\n\n"
            "TÜM ÖZELLİKLER TEK UYGULAMADA\n\n"
            "• Otomatik Bozuk Para Kavanozu (Kumbara)\n"
            "Bugün limitinin altında mı kaldın? Ertesi sabah uygulamayı açtığında harcamadan artan tutar bozuk paralarla kavanozuna otomatik düşer ve hedefine doğru birikir. Limitini aştığında ise fark kavanozdan düşülerek gerçek birikimin şeffafça korunur.\n\n"
            "• Anlık Günlük Güvenli Harcama Limiti\n"
            "\"Ay sonu nasıl gelecek?\" stresine son ver. Her harcama eklediğinde günün kalan bütçesi anında güncellenir, ay sonunda sürpriz açıklarla karşılaşmazsın.\n\n"
            "• Sesli Harcama Takibi, Ana Ekran Widget'ı ve Hızlı Ayarlar Kutusu\n"
            "Uzun formlarla zaman kaybetme. Uygulama içinden, Ana Ekran widget'ından veya Android Hızlı Ayarlar kutusundan mikrofona dokunup \"Markette kartla 450 TL\" de. Tutar, ödeme yöntemi ve kategori 2 saniyede otomatik kaydedilir.\n\n"
            "• Rutin Tasarrufu ve Harcamasız Gün Serisi\n"
            "Kahve, yemek siparişi veya taksi gibi günlük alışkanlıklarını tanımla; o gün vazgeçtiğinde tek dokunuşla \"Almadım\" de ve gerçek birikime dönüşmesini izle. Suçluluk hissettirmeyen hatırlatmalarla Harcamasız Gün serini koru.\n\n"
            "• Haftalık, Aylık ve Yıllık Analizler + Kategori Limitleri\n"
            "Market, kafe, restoran, ulaşım ve fatura harcamalarını anlaşılır grafiklerle incele, kategorilere özel aylık bütçe limitleri koy.\n\n"
            "• Abonelik, Sabit Gider ve Kredi Kartı Taksit Yönetimi\n"
            "Netflix, Spotify, faturalar ve kredi kartı taksitlerini tek ekranda takip et; önümüzdeki aylardaki ödeme yükünü önceden bil.\n\n"
            "%100 GİZLİ VE BANKASIZ BÜTÇE UYGULAMASI\n\n"
            "Trinkow asla banka şifresi, internet bankacılığı erişimi veya kredi kartı numarası istemez. Sesli giriş cihaz içinde çalışır ve verilerin asla satılmaz. 11 dil, çoklu para birimi, özel gün dönümü (00:00/03:00/06:00) ve veri dışa aktarma desteği sunar.\n\n"
            "Paranı kontrol altına almak ve kumbaranı doldurmak için Trinkow'u hemen ücretsiz indir, bugünün net harcama limitini 10 saniyede öğren!\n\n"
            "Web Sitesi: https://trinkow.app | Destek: https://trinkow.app/destek"
        ),
        "changelog": (
            "Yeni Otomatik Bozuk Para Kavanozu geldi!\n"
            "• Günlük bütçenden artan tutar ertesi sabah kavanozuna otomatik düşer, aşımlarda şeffafça dengelenir.\n"
            "• Sol kenardaki zarif kavanoz çıkıntısı ile hedefini ve birikimini tek dokunuşla gör.\n"
            "• İlk günden özgür kullanım: Onboarding paywall duvarı kaldırıldı ve hız iyileştirmeleri yapıldı."
        ),
    },
    "en-US": {
        "title": "Trinkow: Budget & Expense Jar",
        "short_description": "Daily budget tracker, expense manager & automatic savings jar. No bank login.",
        "must_in_167": "budget",
        "full_description": (
            "Take calm control of your money with Trinkow — the daily budget tracker, expense manager, and automatic savings jar that shows your safe daily limit in 10 seconds!\n\n"
            "Most budget apps and spending trackers only look backward at past receipts. Trinkow looks forward. Enter your monthly income, fixed bills, rent, subscriptions, installments, and savings goal — our daily budget planner turns them into one real-time safe spending limit until payday.\n\n"
            "COMPLETE FEATURE SET\n\n"
            "• Automatic Coin Jar (Visual Savings)\n"
            "Finish the day under budget and watch your leftover money automatically drop into your glass Coin Jar the next morning toward your savings goal. Overspend and Trinkow transparently adjusts your jar so your savings stay honest.\n\n"
            "• Real-Time Safe Daily Spending Limit\n"
            "Stop guessing if you can afford lunch or weekend plans. Every expense updates today's remaining budget instantly so month-end surprises disappear.\n\n"
            "• Voice Expense Tracker, Home Screen Widget & Quick Settings Tile\n"
            "Log spending in 2 seconds without long forms. Tap the microphone, Home Screen widget, or Android Quick Settings Tile and speak naturally (\"$18 lunch by card\"). Amount, payment method, and category fill automatically.\n\n"
            "• Routine Savings & No-Spend Day Streak Protection\n"
            "Turn skipped takeaway coffee, delivery, or rideshares into measurable savings with one tap while friendly reminders keep your No-Spend Day streak alive.\n\n"
            "• Weekly, Monthly & Yearly Analytics + Category Limits\n"
            "Review clear category charts, set custom monthly limits, and keep Netflix, Spotify, rent, utilities, and credit card installments organized in one view.\n\n"
            "100% PRIVATE MONEY MANAGER — ZERO BANK LOGIN REQUIRED\n\n"
            "Trinkow never asks for bank passwords, open-banking logins, or card numbers. Voice input runs on-device, your data is never sold, and you get 11 languages, multi-currency support, custom day rollover (00:00/03:00/06:00), and full data export.\n\n"
            "Download Trinkow free today — know your safe daily spending limit in 10 seconds and start filling your Coin Jar!\n\n"
            "Website: https://trinkow.app | Support: https://trinkow.app/support"
        ),
        "changelog": (
            "Meet the new Automatic Coin Jar!\n"
            "• Leftover daily budget automatically drops into your Coin Jar the next morning, filling steadily toward your goal.\n"
            "• Tap the sleek left-edge jar tab on Today to inspect your savings anytime.\n"
            "• Removed early onboarding paywalls plus speed and stability improvements."
        ),
    },
    "en-GB": {
        "title": "Trinkow: Daily Budget Planner",
        "short_description": "Spending tracker, money manager & automatic saving jar. Safe limit, no bank.",
        "must_in_167": "budget",
        "full_description": (
            "Take calm control of your finances with Trinkow — the daily budget planner, spending tracker, and automatic saving jar showing your safe daily limit in 10 seconds!\n\n"
            "Unlike traditional expense apps that only review past transactions, Trinkow looks forward. Enter your monthly income, fixed bills, rent, subscriptions, instalments, and saving target — Trinkow calculates one clear safe daily allowance until payday.\n\n"
            "COMPLETE FEATURE SET\n\n"
            "• Automatic Coin Jar\n"
            "Stay under today's limit and watch your unspent money automatically drop into your glass Coin Jar the next morning toward your target. Overspend and Trinkow adjusts the balance transparently.\n\n"
            "• Real-Time Safe Daily Spending Limit\n"
            "Every expense updates today's remaining budget instantly, keeping month-end stress away.\n\n"
            "• Voice Spending Tracker, Home Screen Widget & Quick Settings Tile\n"
            "Log spending in 2 seconds by voice (\"£12 lunch by card\") from the app, Home Screen widget, or Quick Settings Tile.\n\n"
            "• Routine Savings & No-Spend Day Streaks\n"
            "Turn skipped takeaway coffee or delivery into real savings with one tap and keep your streak alive.\n\n"
            "• Clear Analytics, Category Caps & Subscription Organiser\n"
            "Track weekly, monthly, and yearly charts, set category budgets, and manage bills and instalments in one place.\n\n"
            "100% PRIVATE — ZERO BANK LOGIN REQUIRED\n\n"
            "No bank passwords or card numbers ever. On-device speech recognition, 11 languages, multi-currency support, custom day rollover, and easy data export.\n\n"
            "Download Trinkow free today and see your safe daily limit in 10 seconds!\n\n"
            "Website: https://trinkow.app | Support: https://trinkow.app/support"
        ),
        "changelog": (
            "Meet the new Automatic Coin Jar!\n"
            "• Leftover daily budget automatically drops into your saving jar each morning toward your goal.\n"
            "• Tap the left-edge jar tab on Today to check your progress anytime.\n"
            "• Smoother onboarding without early paywalls plus performance improvements."
        ),
    },
    "de-DE": {
        "title": "Trinkow: Haushaltsbuch, Sparen",
        "short_description": "Ausgaben Tracker, Tagesbudget & automatisches Sparglas. Geld sparen ohne Bank.",
        "must_in_167": "haushaltsbuch",
        "full_description": (
            "Mit Trinkow wird dein Haushaltsbuch, Ausgaben Tracker, Tagesbudget und automatisches Sparglas ganz leicht: Sieh in 10 Sekunden, wie viel Geld du heute sicher ausgeben kannst!\n\n"
            "Klassische Finanz-Apps zeigen nur vergangene Ausgaben. Trinkow blickt nach vorn. Gib Einkommen, Fixkosten (Miete, Strom, Abos, Raten) und Sparziel ein — Trinkow berechnet dein sicheres Tagesbudget bis zum nächsten Gehalt.\n\n"
            "ALLE FUNKTIONEN IN EINER APP\n\n"
            "• Automatisches Sparglas (Münzglas)\n"
            "Bleibst du heute unter deinem Tageslimit, landet das Restbudget am nächsten Morgen automatisch in deinem Sparglas. Bei Überschreitung wird transparent ausgeglichen.\n\n"
            "• Sicheres Tageslimit in Echtzeit\n"
            "Jede Ausgabe aktualisiert dein verfügbares Tagesbudget sofort — keine Überraschungen am Monatsende.\n\n"
            "• Spracheingabe, Startbildschirm-Widget & Schnelleinstellungen\n"
            "Erfasse Ausgaben in 2 Sekunden per Stimme (\"14 Euro Mittagessen mit Karte\") direkt per Widget oder Android-Kachel.\n\n"
            "• Routinen-Ersparnis & No-Spend-Day-Serie\n"
            "Verwandle ausgelassenen Coffee-to-go oder Lieferdienst per Tipp in echte Ersparnisse und halte deine Serie.\n\n"
            "• Auswertungen, Kategorielimits & Abo-Planer\n"
            "Wochen-, Monats- und Jahresgrafiken, Kategorielimits sowie Übersicht über Abos und Ratenzahlungen.\n\n"
            "100 % PRIVAT — OHNE BANKVERBINDUNG\n\n"
            "Keine Bankpasswörter oder Kartennummern. Spracherkennung auf dem Gerät, 11 Sprachen, mehrere Währungen und Datenexport.\n\n"
            "Lade Trinkow jetzt kostenlos herunter und kenne dein sicheres Tagesbudget in 10 Sekunden!\n\n"
            "Website: https://trinkow.app | Support: https://trinkow.app/support"
        ),
        "changelog": (
            "Neu: Automatisches Sparglas!\n"
            "• Restbudget vom Tag landet am nächsten Morgen automatisch als Münzen in deinem Sparglas.\n"
            "• Über die seitliche Lasche links öffnest du dein Sparziel jederzeit mit einem Tipp.\n"
            "• Direkter Start ohne frühe Paywall und Leistungsverbesserungen."
        ),
    },
    "es-ES": {
        "title": "Trinkow: Control de Gastos",
        "short_description": "Presupuesto diario, gestor de dinero y hucha automática. Sin conectar banco.",
        "must_in_167": "control de gastos",
        "full_description": (
            "Con Trinkow lleva tu control de gastos, presupuesto diario, finanzas personales y hucha automática de ahorro: descubre en 10 segundos cuánto puedes gastar hoy sin banco.\n\n"
            "Introduce tus ingresos, gastos fijos (alquiler, facturas, suscripciones, cuotas) y objetivo de ahorro: Trinkow calcula tu límite diario seguro hasta tu próximo sueldo.\n\n"
            "TODAS LAS FUNCIONES EN UNA APP\n\n"
            "• Hucha Automática de Monedas\n"
            "¿Gastaste menos de tu límite hoy? A la mañana siguiente el sobrante cae automáticamente en tu hucha de cristal hacia tu meta. Si te pasas, el saldo se ajusta con claridad.\n\n"
            "• Límite Diario Seguro en Tiempo Real\n"
            "Cada gasto actualiza al instante cuánto puedes gastar hoy para llegar a fin de mes tranquilo.\n\n"
            "• Gastos por Voz, Widget y Ajuste Rápido\n"
            "Registra compras en 2 segundos hablando (\"12 euros comida con tarjeta\") desde la app, el widget o el panel rápido de Android.\n\n"
            "• Ahorro en Rutinas y Racha Sin Gastos\n"
            "Convierte cafés o envíos evitados en ahorro real con un toque y mantén viva tu racha.\n\n"
            "• Gráficos, Límites por Categoría y Suscripciones\n"
            "Estadísticas semanales, mensuales y anuales, límites por categoría y control de suscripciones y plazos.\n\n"
            "100 % PRIVADA — SIN CONEXIÓN BANCARIA\n\n"
            "Nunca pide claves bancarias ni tarjetas. Voz en el dispositivo, 11 idiomas, varias divisas y exportación de datos.\n\n"
            "¡Descarga Trinkow gratis hoy y descubre tu límite diario seguro en 10 segundos!\n\n"
            "Web: https://trinkow.app | Soporte: https://trinkow.app/support"
        ),
        "changelog": (
            "¡Estrenamos la Hucha Automática de Monedas!\n"
            "• El saldo que no gastas hoy cae automáticamente en tu hucha la mañana siguiente hacia tu meta.\n"
            "• Abre tu hucha con un toque desde la pestaña lateral izquierda en Hoy.\n"
            "• Inicio sin barreras de pago tempranas y mejoras de velocidad."
        ),
    },
    "es-419": {
        "title": "Trinkow: Control de Gastos",
        "short_description": "Presupuesto diario, gestor de dinero y alcancía automática. Sin banco.",
        "must_in_167": "control de gastos",
        "full_description": (
            "Organiza tus finanzas con Trinkow: control de gastos, presupuesto diario y alcancía automática de ahorro que muestra en 10 segundos cuánto puedes gastar hoy sin conectar banco.\n\n"
            "Ingresa tu sueldo o quincena, gastos fijos (renta, servicios, suscripciones, meses) y meta de ahorro: Trinkow calcula tu límite diario seguro hasta tu próximo pago.\n\n"
            "FUNCIONES PRINCIPALES\n\n"
            "• Alcancía Automática de Monedas\n"
            "Si hoy gastas menos de tu límite, a la mañana siguiente el sobrante cae solo en tu alcancía de cristal rumbo a tu meta. Si te pasas, el ajuste es transparente.\n\n"
            "• Límite Diario en Tiempo Real\n"
            "Cada gasto actualiza al momento tu saldo seguro del día para llegar sin apuros a la quincena.\n\n"
            "• Registro por Voz, Widget y Acceso Rápido\n"
            "Dicta tus gastos en 2 segundos (\"180 pesos comida con tarjeta\") desde la app, widget o panel rápido de Android.\n\n"
            "• Ahorro de Rutinas y Racha Sin Gastos\n"
            "Convierte cafés o antojos evitados en ahorro visible con un toque y protege tu racha.\n\n"
            "• Gráficas, Límites por Categoría y Suscripciones\n"
            "Revisa reportes semanales, mensuales y anuales, suscripciones y pagos a meses en un solo lugar.\n\n"
            "100 % PRIVADA — SIN CLAVES BANCARIAS\n\n"
            "Sin acceso a tu banco ni números de tarjeta. Voz local en tu teléfono, 11 idiomas, varias monedas y exportación de datos.\n\n"
            "¡Descarga Trinkow gratis hoy y conoce tu límite diario seguro en 10 segundos!\n\n"
            "Web: https://trinkow.app | Soporte: https://trinkow.app/support"
        ),
        "changelog": (
            "¡Nueva Alcancía Automática de Monedas!\n"
            "• Lo que ahorras de tu límite diario entra automáticamente a tu alcancía la mañana siguiente.\n"
            "• Toca la pestaña lateral izquierda en Hoy para revisar tu avance al instante.\n"
            "• Inicio más fluido sin pantallas de pago tempranas y mejoras de rendimiento."
        ),
    },
    "fr-FR": {
        "title": "Trinkow: Budget & Dépenses",
        "short_description": "Suivi des dépenses, budget quotidien et tirelire automatique. Sans banque.",
        "must_in_167": "dépenses",
        "full_description": (
            "Trinkow simplifie votre suivi des dépenses, budget quotidien et tirelire d'épargne automatique : découvrez en 10 secondes combien dépenser aujourd'hui sans banque !\n\n"
            "Indiquez vos revenus, charges fixes (loyer, factures, abonnements, mensualités) et objectif d'épargne : Trinkow calcule votre limite quotidienne sûre jusqu'à la prochaine paie.\n\n"
            "TOUTES LES FONCTIONS AU MÊME ENDROIT\n\n"
            "• Tirelire Automatique à Pièces\n"
            "Vous dépensez moins que votre limite aujourd'hui ? Le lendemain matin, le reste tombe automatiquement dans votre bocal vers votre objectif. En cas de dépassement, l'ajustement reste transparent.\n\n"
            "• Limite Quotidienne en Temps Réel\n"
            "Chaque dépense met à jour instantanément votre marge du jour pour finir le mois sans stress.\n\n"
            "• Saisie Vocale, Widget et Raccourci Rapide\n"
            "Dictez une dépense en 2 secondes (\"15 euros déjeuner carte\") via l'app, le widget ou la tuile rapide Android.\n\n"
            "• Épargne sur Routines & Série Sans Dépense\n"
            "Transformez cafés ou livraisons évités en économies concrètes en un geste et préservez votre série.\n\n"
            "• Analyses, Plafonds par Catégorie et Abonnements\n"
            "Graphiques hebdomadaires, mensuels et annuels, plafonds personnalisés et suivi des abonnements.\n\n"
            "100 % PRIVÉ — SANS CONNEXION BANCAIRE\n\n"
            "Aucun mot de passe bancaire ni carte demandé. Voix sur l'appareil, 11 langues, multi-devises et export de données.\n\n"
            "Téléchargez Trinkow gratuitement aujourd'hui et découvrez votre limite du jour en 10 secondes !\n\n"
            "Site : https://trinkow.app | Support : https://trinkow.app/support"
        ),
        "changelog": (
            "Découvrez la nouvelle Tirelire Automatique !\n"
            "• Le budget non dépensé du jour tombe automatiquement dans votre bocal le lendemain matin.\n"
            "• Ouvrez votre tirelire en un geste via l'onglet discret sur le bord gauche.\n"
            "• Démarrage sans paywall immédiat et améliorations de fluidité."
        ),
    },
    "it-IT": {
        "title": "Trinkow: Gestione Spese Budget",
        "short_description": "Budget giornaliero, controllo spese e salvadanaio automatico senza banca.",
        "must_in_167": "spese",
        "full_description": (
            "Con Trinkow la gestione spese, il budget giornaliero e il salvadanaio automatico di risparmio sono semplicissimi: scopri in 10 secondi quanto puoi spendere oggi senza banca!\n\n"
            "Inserisci entrate, spese fisse (affitto, bollette, abbonamenti, rate) e obiettivo di risparmio: Trinkow calcola il tuo limite giornaliero sicuro fino al prossimo stipendio.\n\n"
            "TUTTE LE FUNZIONI IN UN'UNICA APP\n\n"
            "• Salvadanaio Automatico a Monete\n"
            "Resti sotto il limite oggi? La mattina seguente il residuo cade automaticamente nel tuo barattolo verso l'obiettivo. Se sfori, il saldo si bilancia con trasparenza.\n\n"
            "• Limite Giornaliero in Tempo Reale\n"
            "Ogni spesa aggiorna subito il budget residuo di oggi per evitare sorprese a fine mese.\n\n"
            "• Spese Vocali, Widget e Riquadro Rapido\n"
            "Aggiungi spese a voce in 2 secondi (\"12 euro pranzo carta\") dall'app, dal widget o dai riquadri rapidi Android.\n\n"
            "• Risparmio Routine e Serie Senza Spese\n"
            "Trasforma caffè o consegne evitate in risparmi reali con un tocco e mantieni viva la serie.\n\n"
            "• Grafici, Limiti di Categoria e Abbonamenti\n"
            "Report settimanali, mensili e annuali, budget per categoria e gestione abbonamenti e rate.\n\n"
            "100 % PRIVATA — ZERO ACCESSO BANCARIO\n\n"
            "Nessuna password bancaria o carta di credito. Voce sul dispositivo, 11 lingue, multivaluta ed esportazione dati.\n\n"
            "Scarica Trinkow gratis ora e scopri il tuo limite giornaliero sicuro in 10 secondi!\n\n"
            "Sito: https://trinkow.app | Supporto: https://trinkow.app/support"
        ),
        "changelog": (
            "Ecco il nuovo Salvadanaio Automatico!\n"
            "• Il budget risparmiato oggi cade automaticamente nel barattolo la mattina seguente.\n"
            "• Tocca la linguetta sul bordo sinistro di Oggi per controllare il tuo obiettivo.\n"
            "• Avvio senza paywall iniziale e miglioramenti di prestazioni."
        ),
    },
    "pt-BR": {
        "title": "Trinkow: Controle de Gastos",
        "short_description": "Orçamento diário, controle financeiro e cofrinho automático. Sem banco.",
        "must_in_167": "controle de gastos",
        "full_description": (
            "Organize suas finanças com o Trinkow: controle de gastos, orçamento diário e cofrinho automático de economia que mostra em 10 segundos quanto gastar hoje sem banco!\n\n"
            "Informe renda mensal, contas fixas (aluguel, assinaturas, parcelas) e meta de economia: o Trinkow calcula automaticamente seu limite diário seguro até o próximo pagamento.\n\n"
            "RECURSOS COMPLETOS EM UM SÓ APP\n\n"
            "• Cofrinho Automático de Moedas\n"
            "Ficou abaixo do limite hoje? Na manhã seguinte a sobra cai automaticamente no seu pote de vidro rumo à sua meta. Se passar, o saldo ajusta com clareza.\n\n"
            "• Limite Diário em Tempo Real\n"
            "Cada gasto atualiza na hora quanto resta hoje, evitando sustos no fim do mês.\n\n"
            "• Registro por Voz, Widget e Bloco Rápido\n"
            "Fale seus gastos em 2 segundos (\"35 reais almoço no cartão\") pelo app, widget ou painel rápido do Android.\n\n"
            "• Economia em Rotinas e Sequência Sem Gastos\n"
            "Transforme cafés ou delivery evitados em economia real com um toque e proteja sua sequência.\n\n"
            "• Gráficos, Limites por Categoria e Parcelas\n"
            "Análises semanais, mensais e anuais, assinaturas e parcelas do cartão no mesmo lugar.\n\n"
            "100 % PRIVADO — SEM SENHA DE BANCO\n\n"
            "Nunca pede login bancário nem número do cartão. Voz no aparelho, 11 idiomas, várias moedas e exportação de dados.\n\n"
            "Baixe o Trinkow grátis hoje e descubra seu limite diário seguro em 10 segundos!\n\n"
            "Site: https://trinkow.app | Suporte: https://trinkow.app/support"
        ),
        "changelog": (
            "Chegou o novo Cofrinho Automático de Moedas!\n"
            "• O que sobra do seu limite diário entra automaticamente no pote na manhã seguinte.\n"
            "• Toque na aba lateral esquerda em Hoje para ver seu progresso a qualquer hora.\n"
            "• Início sem paywall imediato e melhorias de velocidade."
        ),
    },
    "pt-PT": {
        "title": "Trinkow: Orçamento e Despesas",
        "short_description": "Controlo de gastos diários, gestor financeiro e mealheiro automático sem banco.",
        "must_in_167": "orçamento",
        "full_description": (
            "Com o Trinkow, o seu orçamento diário, controlo de despesas e mealheiro automático de poupança ficam claros em 10 segundos — sem ligar a conta bancária!\n\n"
            "Introduza o salário, despesas fixas (renda, faturas, subscrições, prestações) e objetivo de poupança: o Trinkow calcula automaticamente o seu limite diário seguro.\n\n"
            "TODAS AS FUNCIONALIDADES NUMA APP\n\n"
            "• Mealheiro Automático de Moedas\n"
            "Gastou menos do que o limite hoje? Na manhã seguinte a sobra cai automaticamente no seu mealheiro rumo à sua meta. Se ultrapassar, o equilíbrio é transparente.\n\n"
            "• Limite Diário em Tempo Real\n"
            "Cada despesa atualiza de imediato quanto pode gastar hoje sem apertos no fim do mês.\n\n"
            "• Registo por Voz, Widget e Atalho Rápido\n"
            "Registe despesas por voz em 2 segundos (\"12 euros almoço cartão\") na app, widget ou painel rápido Android.\n\n"
            "• Poupança em Rotinas e Série Sem Gastos\n"
            "Transforme cafés ou entregas evitadas em poupança real num toque e mantenha a série.\n\n"
            "• Gráficos, Limites e Subscrições\n"
            "Consulte análises semanais, mensais e anuais e acompanhe subscrições e prestações.\n\n"
            "100 % PRIVADO — SEM ACESSO BANCÁRIO\n\n"
            "Sem palavras-passe bancárias nem cartões. Voz no dispositivo, 11 idiomas, várias moedas e exportação de dados.\n\n"
            "Descarregue o Trinkow grátis hoje e saiba o seu limite diário em 10 segundos!\n\n"
            "Site: https://trinkow.app | Suporte: https://trinkow.app/support"
        ),
        "changelog": (
            "Novo Mealheiro Automático de Moedas!\n"
            "• O valor poupado do limite diário entra automaticamente no frasco na manhã seguinte.\n"
            "• Abra o mealheiro num toque pelo separador discreto à esquerda em Hoje.\n"
            "• Arranque livre sem paywall imediato e melhorias de desempenho."
        ),
    },
    "pl-PL": {
        "title": "Trinkow: Budżet i Wydatki",
        "short_description": "Dzienny limit wydatków, kontrola finansów i automatyczna skarbonka bez banku.",
        "must_in_167": "budżet",
        "full_description": (
            "Z Trinkow domowy budżet, kontrola wydatków i automatyczna skarbonka do oszczędzania są proste: w 10 sekund zobaczysz, ile możesz dziś bezpiecznie wydać bez banku!\n\n"
            "Wpisz miesięczny dochód, stałe rachunki (czynsz, subskrypcje, raty) i cel oszczędnościowy, a Trinkow codziennie wyliczy Twój bezpieczny dzienny limit aż do wypłaty.\n\n"
            "WSZYSTKO W JEDNEJ APLIKACJI\n\n"
            "• Automatyczna Skarbonka (Słoik z Monetami)\n"
            "Zostało Ci coś z dzisiejszego limitu? Następnego ranka nadwyżka automatycznie wpada do skarbonki, przybliżając Cię do celu. Przy przekroczeniu saldo koryguje się przejrzyście.\n\n"
            "• Dzienny Limit Wydatków na Żywo\n"
            "Każdy wydatek natychmiast aktualizuje kwotę na dziś — koniec ze stresem pod koniec miesiąca.\n\n"
            "• Głosowe Dodawanie, Widżet i Kafelek Szybkich Ustawień\n"
            "Dodaj wydatek głosem w 2 sekundy (\"45 zł zakupy kartą\") z aplikacji, widżetu lub panelu Androida.\n\n"
            "• Oszczędzanie na Nawykach i Seria Dni bez Wydatków\n"
            "Zamień pominiętą kawę lub dostawę w realne oszczędności jednym stuknięciem i chroń swoją serię.\n\n"
            "• Wykresy, Limity Kategorii i Subskrypcje\n"
            "Analizy tygodniowe, miesięczne i roczne oraz pełna kontrola nad rachunkami i ratami.\n\n"
            "100% PRYWATNOŚCI — BEZ LOGOWANIA DO BANKU\n\n"
            "Nigdy nie podajesz haseł bankowych ani numeru karty. Mowa działa lokalnie, 11 języków, wiele walut i eksport danych.\n\n"
            "Pobierz Trinkow za darmo i poznaj swój dzienny limit w 10 sekund!\n\n"
            "Strona: https://trinkow.app | Wsparcie: https://trinkow.app/support"
        ),
        "changelog": (
            "Nowość: Automatyczna Skarbonka z monetami!\n"
            "• Niewydany dzienny limit następnego ranka sam wpada do Twojej skarbonki.\n"
            "• Otwórz skarbonkę jednym kliknięciem z dyskretnej zakładki po lewej stronie.\n"
            "• Swobodny start bez wczesnego paywalla i poprawki wydajności."
        ),
    },
    "cs-CZ": {
        "title": "Trinkow: Rozpočet a Výdaje",
        "short_description": "Denní limit útrat, sledování výdajů a automatická pokladnička bez banky.",
        "must_in_167": "rozpočet",
        "full_description": (
            "S Trinkow máš denní rozpočet, sledování výdajů a automatickou pokladničku na spoření pod kontrolou: za 10 sekund víš, kolik můžeš dnes bezpečně utratit bez banky!\n\n"
            "Zadej měsíční příjem, pevné výdaje (nájem, účty, předplatné, splátky) a cíl spoření — Trinkow automaticky vypočítá bezpečný denní limit do další výplaty.\n\n"
            "VŠECHNY FUNKCE V JEDNÉ APLIKACI\n\n"
            "• Automatická Pokladnička (Sklenice na Mince)\n"
            "Zůstaneš dnes pod limitem? Příští ráno zbytek automaticky spadne do pokladničky a přiblíží tě k cíli. Při překročení se zůstatek transparentně upraví.\n\n"
            "• Denní Limit v Reálném Čase\n"
            "Každý výdaj ihned přepočítá zůstatek pro dnešek, aby tě konec měsíce nepřekvapil.\n\n"
            "• Hlasové Zadávání, Widget a Dlaždice Rychlého Nastavení\n"
            "Nadiktuj výdaj za 2 sekundy (\"180 Kč oběd kartou\") z aplikace, widgetu nebo rychlého panelu Androidu.\n\n"
            "• Úspory z Rutin a Série Dnů bez Útrat\n"
            "Proměň vynechanou kávu nebo rozvoz ve skutečné úspory jedním klepnutím a chraň svou sérii.\n\n"
            "• Grafy, Limity Kategorií a Předplatné\n"
            "Týdenní, měsíční a roční přehledy i správa předplatného a splátek na jednom místě.\n\n"
            "100 % SOUKROMÍ — BEZ PŘIHLÁŠENÍ DO BANKY\n\n"
            "Nikdy nechce bankovní hesla ani čísla karet. Hlas běží v zařízení, 11 jazyků, více měn a export dat.\n\n"
            "Stáhni si Trinkow zdarma a zjisti svůj bezpečný denní limit během 10 sekund!\n\n"
            "Web: https://trinkow.app | Podpora: https://trinkow.app/support"
        ),
        "changelog": (
            "Nová Automatická Pokladnička je tady!\n"
            "• Ušetřený denní limit příští ráno sám přibude do tvé sklenice na mince.\n"
            "• Klepni na boční záložku vlevo na obrazovce Dnes a mrkni na svůj cíl.\n"
            "• Volný start bez úvodního paywallu a rychlejší chod aplikace."
        ),
    },
    "ro": {
        "title": "Trinkow: Buget și Cheltuieli",
        "short_description": "Evidența cheltuielilor, buget zilnic și pușculiță automată fără bancă.",
        "must_in_167": "buget",
        "full_description": (
            "Cu Trinkow îți gestionezi ușor bugetul zilnic, evidența cheltuielilor și pușculița automată de economii: afli în 10 secunde cât poți cheltui în siguranță azi fără bancă!\n\n"
            "Introdu venitul lunar, cheltuielile fixe (chirie, facturi, abonamente, rate) și ținta de economii, iar Trinkow calculează automat limita zilnică sigură până la salariu.\n\n"
            "TOATE FUNCȚIILE ÎNTR-O SINGURĂ APLICAȚIE\n\n"
            "• Pușculiță Automată cu Monede\n"
            "Ai rămas sub limita zilnică? Dimineața următoare diferența intră automat în borcanul tău de economii spre obiectiv. Dacă depășești, soldul se reglează transparent.\n\n"
            "• Limită Zilnică Sigură în Timp Real\n"
            "Fiecare cheltuială actualizează imediat suma rămasă pentru azi, fără surprize la final de lună.\n\n"
            "• Adăugare Vocală, Widget și Setări Rapide\n"
            "Dictează cheltuieli în 2 secunde (\"45 lei prânz cu cardul\") din aplicație, widget sau panoul rapid Android.\n\n"
            "• Economii din Rutine și Serie Zile Fără Cheltuieli\n"
            "Transformă cafelele sau comenzile evitate în economii reale dintr-o atingere și menține seria.\n\n"
            "• Grafice, Limite pe Categorii și Abonamente\n"
            "Rapoarte săptămânale, lunare și anuale și evidența abonamentelor și ratelor într-un singur ecran.\n\n"
            "100% PRIVAT — FĂRĂ CONECTARE LA BANCĂ\n\n"
            "Niciodată parole bancare sau numere de card. Voce pe dispozitiv, 11 limbi, mai multe valute și export de date.\n\n"
            "Descarcă Trinkow gratuit acum și află limita ta zilnică sigură în 10 secunde!\n\n"
            "Site: https://trinkow.app | Suport: https://trinkow.app/support"
        ),
        "changelog": (
            "Noua Pușculiță Automată cu monede a sosit!\n"
            "• Ce rămâne din bugetul zilnic intră automat dimineața în borcanul tău de economii.\n"
            "• Deschide pușculița dintr-o atingere de pe marginea stângă a ecranului Azi.\n"
            "• Start liber fără paywall inițial și îmbunătățiri de performanță."
        ),
    },
    "ru-RU": {
        "title": "Trinkow: Бюджет и Расходы",
        "short_description": "Учёт расходов, дневной лимит бюджета и автокопилка. Финансы без банка.",
        "must_in_167": "расход",
        "full_description": (
            "Trinkow — удобный учёт расходов, дневной бюджет и автоматическая копилка накоплений: узнайте за 10 секунд, сколько можно безопасно потратить сегодня без банка!\n\n"
            "Укажите доход, обязательные платежи (аренда, счета, подписки, рассрочки) и цель накоплений — Trinkow рассчитает безопасный дневной лимит до следующей зарплаты.\n\n"
            "ВСЕ ФУНКЦИИ В ОДНОМ ПРИЛОЖЕНИИ\n\n"
            "• Автоматическая Копилка с Монетами\n"
            "Потратили меньше лимита сегодня? Следующим утром остаток сам упадёт в вашу стеклянную копилку на пути к цели. При перерасходе баланс прозрачно обновится.\n\n"
            "• Дневной Лимит в Реальном Времени\n"
            "Каждая трата сразу обновляет остаток на сегодня — без стресса в конце месяца.\n\n"
            "• Голосовой Ввод, Виджет и Быстрая Плитка Android\n"
            "Добавляйте траты голосом за 2 секунды («450 обед картой») из приложения, виджета или шторки Android.\n\n"
            "• Экономия на Привычках и Серия Дней без Трат\n"
            "Превращайте пропущенный кофе или доставку в реальные накопления одним касанием и сохраняйте серию.\n\n"
            "• Аналитика, Лимиты Категорий и Подписки\n"
            "Графики за неделю, месяц и год, лимиты по категориям и контроль подписок и рассрочек.\n\n"
            "100% ПРИВАТНО — БЕЗ ПОДКЛЮЧЕНИЯ БАНКА\n\n"
            "Без банковских паролей и номеров карт. Распознавание речи на устройстве, 11 языков, разные валюты и экспорт данных.\n\n"
            "Скачайте Trinkow бесплатно и узнайте свой безопасный дневной лимит за 10 секунд!\n\n"
            "Сайт: https://trinkow.app | Поддержка: https://trinkow.app/support"
        ),
        "changelog": (
            "Встречайте новую Автоматическую Копилку!\n"
            "• Остаток дневного лимита следующим утром сам пополняет банку с монетами к вашей цели.\n"
            "• Открывайте копилку в одно касание через язычок слева на экране «Сегодня».\n"
            "• Свободный старт без раннего пейволла и улучшения скорости работы."
        ),
    },
}


def validate_all() -> None:
    errors: list[str] = []

    for loc, data in IOS_LOCALES.items():
        name = data["name"]
        sub = data["subtitle"]
        kw = data["keywords"]
        promo = data["promotional_text"]
        desc = data["description"]
        notes = data["release_notes"]

        if len(name) > 30:
            errors.append(f"iOS {loc}: name too long ({len(name)} > 30): {name}")
        if len(sub) > 30:
            errors.append(f"iOS {loc}: subtitle too long ({len(sub)} > 30): {sub}")
        if len(kw) > 100:
            errors.append(f"iOS {loc}: keywords too long ({len(kw)} > 100): {kw}")
        if ", " in kw or " ," in kw:
            errors.append(f"iOS {loc}: keywords contain space around comma: {kw}")
        if len(promo) > 170:
            errors.append(f"iOS {loc}: promotional_text too long ({len(promo)} > 170)")
        if len(desc) > 4000:
            errors.append(f"iOS {loc}: description too long ({len(desc)} > 4000)")
        if len(notes) > 4000 or not notes.strip():
            errors.append(f"iOS {loc}: invalid release_notes length ({len(notes)})")

        # Check keyword overlap between name, subtitle, and keywords
        name_toks = tokenize_words(name)
        sub_toks = tokenize_words(sub)
        kw_list = [k.strip().lower() for k in kw.split(",") if k.strip()]
        if len(kw_list) != len(set(kw_list)):
            errors.append(f"iOS {loc}: duplicate entries in keywords: {kw}")
        overlap_ns = name_toks & sub_toks
        if overlap_ns:
            errors.append(f"iOS {loc}: name/subtitle overlap: {overlap_ns}")
        kw_toks = set()
        for item in kw_list:
            kw_toks |= tokenize_words(item)
        overlap_k = kw_toks & (name_toks | sub_toks)
        if overlap_k:
            errors.append(f"iOS {loc}: keywords overlap with name/subtitle: {overlap_k}")

    for loc, data in ANDROID_LOCALES.items():
        title = data["title"]
        short = data["short_description"]
        full = data["full_description"]
        chg = data["changelog"]
        must = data["must_in_167"].lower()

        if len(title) > 30:
            errors.append(f"Android {loc}: title too long ({len(title)} > 30): {title}")
        if len(short) > 80:
            errors.append(f"Android {loc}: short_description too long ({len(short)} > 80): {short}")
        if len(full) > 4000:
            errors.append(f"Android {loc}: full_description too long ({len(full)} > 4000)")
        if len(chg) > 500 or not chg.strip():
            errors.append(f"Android {loc}: changelog invalid ({len(chg)} chars)")
        if must not in full[:167].lower():
            errors.append(f"Android {loc}: '{must}' not in first 167 chars: {full[:167]!r}")

    if errors:
        raise SystemExit("Validation failed:\n  - " + "\n  - ".join(errors))


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n", encoding="utf-8")


def sync_fastlane() -> None:
    for loc, data in IOS_LOCALES.items():
        d = IOS_META / loc
        d.mkdir(parents=True, exist_ok=True)
        write_text(d / "name.txt", data["name"])
        write_text(d / "subtitle.txt", data["subtitle"])
        write_text(d / "keywords.txt", data["keywords"])
        write_text(d / "promotional_text.txt", data["promotional_text"])
        write_text(d / "description.txt", data["description"])
        write_text(d / "release_notes.txt", data["release_notes"])
        # Preserve existing URLs if present; create if missing (e.g. new en-GB, pt-PT)
        for url_file, key in (
            ("marketing_url.txt", "marketing_url"),
            ("privacy_url.txt", "privacy_url"),
            ("support_url.txt", "support_url"),
        ):
            target = d / url_file
            if not target.exists():
                write_text(target, data[key])

    for loc, data in ANDROID_LOCALES.items():
        d = ANDROID_META / loc
        d.mkdir(parents=True, exist_ok=True)
        write_text(d / "title.txt", data["title"])
        write_text(d / "short_description.txt", data["short_description"])
        write_text(d / "full_description.txt", data["full_description"])
        write_text(d / "changelogs" / "default.txt", data["changelog"])
        write_text(d / "changelogs" / f"{ANDROID_VERSION_CODE}.txt", data["changelog"])


def sync_csvs() -> None:
    ASSETS_STORE.mkdir(parents=True, exist_ok=True)

    # 1. Apple App Store CSV (all 14 locales)
    apple_csv = ASSETS_STORE / "apple_app_store_listing_translations.csv"
    with apple_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow([
            "locale", "title", "subtitle", "promotional_text",
            "keywords", "description", "support_url", "privacy_url", "eula_url",
        ])
        for loc, data in IOS_LOCALES.items():
            d = IOS_META / loc
            support_url = (d / "support_url.txt").read_text(encoding="utf-8").strip()
            privacy_url = (d / "privacy_url.txt").read_text(encoding="utf-8").strip()
            w.writerow([
                loc,
                data["name"],
                data["subtitle"],
                data["promotional_text"],
                data["keywords"],
                data["description"],
                support_url,
                privacy_url,
                EULA_URL,
            ])

    # 2. Google Play BCP-47 CSV (all 14 locales)
    gp_bcp = ASSETS_STORE / "google_play_store_listing_translations.csv"
    with gp_bcp.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Language code", "Title", "Short description", "Full description"])
        for loc, data in ANDROID_LOCALES.items():
            code = "ro-RO" if loc == "ro" else loc
            w.writerow([code, data["title"], data["short_description"], data["full_description"]])

    # 3. Google Play short codes CSV (11 canonical languages)
    short_map = [
        ("tr", "tr-TR"),
        ("en", "en-US"),
        ("de", "de-DE"),
        ("fr", "fr-FR"),
        ("es", "es-ES"),
        ("it", "it-IT"),
        ("cs", "cs-CZ"),
        ("pt", "pt-BR"),
        ("ru", "ru-RU"),
        ("ro", "ro"),
        ("pl", "pl-PL"),
    ]
    gp_short = ASSETS_STORE / "google_play_store_listing_short_codes.csv"
    with gp_short.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Language", "Title", "Short description", "Full description"])
        for short_code, android_loc in short_map:
            data = ANDROID_LOCALES[android_loc]
            w.writerow([short_code, data["title"], data["short_description"], data["full_description"]])


def main() -> None:
    validate_all()
    sync_fastlane()
    sync_csvs()
    print(f"OK: Validated and synced {len(IOS_LOCALES)} iOS locales, {len(ANDROID_LOCALES)} Android locales, and 3 CSVs.")
    for loc, d in IOS_LOCALES.items():
        print(f"  iOS     {loc:6} | name {len(d['name']):2}/30 | sub {len(d['subtitle']):2}/30 | kw {len(d['keywords']):3}/100 | promo {len(d['promotional_text']):3}/170")
    for loc, d in ANDROID_LOCALES.items():
        print(f"  Android {loc:6} | title {len(d['title']):2}/30 | short {len(d['short_description']):2}/80 | full {len(d['full_description']):4}/4000 | chg {len(d['changelog']):3}/500")


if __name__ == "__main__":
    main()
