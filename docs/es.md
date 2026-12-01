# Hargassner

Supervise su caldera de pellets Hargassner en local desde Gladys: temperaturas, potencia, oxígeno y fallos.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Hargassner** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca la **dirección IP** del regulador de la caldera (red local, sin nube). El puerto telnet por defecto es 23. Use **Probar la conexión** para comprobarlo y guarde. Formato admitido: Nano-PK, firmware V14_1HAR_q1 (otros firmwares pueden dar valores erróneos).

## Uso

La integración crea un dispositivo, **Hargassner pellet boiler**, con las temperaturas de caldera, retorno, humos y exterior, la potencia, el oxígeno y el código de fallo. Los valores se leen cada 5 minutos por defecto (ajustable, mínimo 1 minuto). La caldera es de solo lectura.

## Escenas y paneles

**Disparadores:** _Fallo de la caldera_ (variable `fault_code`), _Fallo de la caldera resuelto_, _Caldera inaccesible_. **Acción:** _Actualizar la caldera_ (salidas `boiler_temperature`, `power`, `has_fault`). **Widget:** _Estado de la caldera_ con temperaturas en directo, potencia, conexión, fallo y botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-hargassner/issues).
