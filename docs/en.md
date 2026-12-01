# Hargassner

Monitor your Hargassner pellet boiler locally from Gladys: temperatures, power, oxygen and faults.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Hargassner** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the **IP address** of the boiler controller (your home network, no cloud). The default telnet port is 23. Use **Test the connection** to check it, then save. Supported layout: Nano-PK, firmware V14_1HAR_q1 (other firmware versions may show wrong values).

## Usage

The integration creates one device, **Hargassner pellet boiler**, with boiler, return, flue gas and outdoor temperatures, power, oxygen and fault code. Values refresh every 5 minutes by default (adjustable, 1 minute minimum). The boiler is read-only.

## Scenes and dashboards

**Triggers:** _Boiler fault_ (variable `fault_code`), _Boiler fault cleared_, _Boiler unreachable_. **Action:** _Refresh the boiler_ (outputs `boiler_temperature`, `power`, `has_fault`). **Widget:** _Boiler status_ with live temperatures, power, connection, fault and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-hargassner/issues).
