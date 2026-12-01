// Dashboard widget: boiler status. Live tiles follow the published states;
// the status rows are computed from what the integration last observed.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { boiler, readAndPublish, status } from './devices/boiler.js';

const logger = createLogger({ name: 'widgets' });

export const BOILER_STATUS_WIDGET = 'boiler_status';
const ACTIONS = { REFRESH: 'refresh' };

const t = (en, fr, de, es) => ({ en, fr, de, es });

function connectionStatus() {
  if (status.online === null) {
    return {
      value: t('Unknown', 'Inconnue', 'Unbekannt', 'Desconocida'),
      color: WIDGET_COLORS.NEUTRAL,
    };
  }
  return status.online
    ? { value: t('Connected', 'Connectée', 'Verbunden', 'Conectada'), color: WIDGET_COLORS.SUCCESS }
    : {
        value: t('Unreachable', 'Injoignable', 'Nicht erreichbar', 'Inaccesible'),
        color: WIDGET_COLORS.DANGER,
      };
}

function faultStatus() {
  return status.faultCode > 0
    ? { value: `#${status.faultCode}`, color: WIDGET_COLORS.DANGER }
    : { value: t('None', 'Aucun', 'Keine', 'Ninguno'), color: WIDGET_COLORS.SUCCESS };
}

export const WIDGETS = {
  [BOILER_STATUS_WIDGET]: {
    async get(gladys) {
      logger.debug(`onWidgetGet <- ${BOILER_STATUS_WIDGET}`);
      const tile = (label, icon, key) => ({
        type: 'value',
        label,
        icon,
        device_feature: boiler.featureExternalId(gladys, key),
      });
      return {
        ttl_seconds: 60,
        components: [
          tile(t('Boiler', 'Chaudière', 'Kessel', 'Caldera'), 'thermometer', 'boilerTemperature'),
          tile(t('Power', 'Puissance', 'Leistung', 'Potencia'), 'zap', 'power'),
          tile(t('Outdoor', 'Extérieur', 'Außen', 'Exterior'), 'sun', 'outdoorTemperature'),
          {
            type: 'status',
            items: [
              {
                label: t('Connection', 'Connexion', 'Verbindung', 'Conexión'),
                icon: 'wifi',
                ...connectionStatus(),
              },
              {
                label: t('Fault', 'Défaut', 'Störung', 'Fallo'),
                icon: 'alert-triangle',
                ...faultStatus(),
              },
            ],
          },
          {
            type: 'button',
            label: t('Refresh now', 'Rafraîchir', 'Jetzt aktualisieren', 'Actualizar ahora'),
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BOILER_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await readAndPublish(gladys, config, { fireEvents: false });
        return t(
          'Boiler refreshed.',
          'Chaudière rafraîchie.',
          'Kessel aktualisiert.',
          'Caldera actualizada.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (fire-and-forget). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
