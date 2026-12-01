# Hargassner

Überwachen Sie Ihren Hargassner-Pelletkessel lokal in Gladys: Temperaturen, Leistung, Sauerstoff und Störungen.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Hargassner** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Reiter **Konfiguration** und geben Sie die **IP-Adresse** der Kesselsteuerung ein (Heimnetz, keine Cloud). Der Telnet-Port ist standardmäßig 23. Prüfen Sie mit **Verbindung testen** und speichern Sie. Unterstütztes Format: Nano-PK, Firmware V14_1HAR_q1 (andere Firmware kann falsche Werte liefern).

## Verwendung

Die Integration legt ein Gerät an, **Hargassner pellet boiler**, mit Kessel-, Rücklauf-, Abgas- und Außentemperatur, Leistung, Sauerstoff und Störungscode. Die Werte werden standardmäßig alle 5 Minuten gelesen (einstellbar, mindestens 1 Minute). Der Kessel ist nur lesbar.

## Szenen und Dashboards

**Auslöser:** _Kesselstörung_ (Variable `fault_code`), _Kesselstörung behoben_, _Kessel nicht erreichbar_. **Aktion:** _Kessel aktualisieren_ (Ausgaben `boiler_temperature`, `power`, `has_fault`). **Widget:** _Kesselstatus_ mit Live-Temperaturen, Leistung, Verbindung, Störung und Aktualisieren-Taste.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-hargassner/issues).
