# Análisis arquitectónico – CloudNotas

## 1. Modelos de servicio (IaaS, PaaS, SaaS)

Si instalo Node.js y MongoDB a mano en una máquina virtual Linux, como en el laboratorio de NGINX en Azure, estoy usando **IaaS**. El proveedor solo me entrega la infraestructura: el datacenter, el hardware, la red física y la virtualización. Todo lo demás queda de mi lado: instalar y actualizar el sistema operativo, aplicar los parches de seguridad, instalar Node.js y MongoDB, abrir solo los puertos necesarios, hacer las copias de seguridad y escalar la máquina si se queda corta.

Si en cambio subo solo mi código a una plataforma administrada (por ejemplo Azure App Service), donde el proveedor se encarga del sistema operativo, el runtime y el servidor web, estoy usando **PaaS**. Ahí yo solo respondo por el código, la configuración y los datos. Si usara una app de notas ya hecha, como Google Keep, sería **SaaS**.

## 2. Modelo de despliegue

La fase en Azure o AWS es una **nube pública**. La infraestructura es del proveedor y la comparten muchos clientes, yo la uso por internet y pago solo lo que consumo. No es privada porque no tengo infraestructura dedicada solo para mí, y tampoco es híbrida: mi portátil con Docker solo lo uso para pruebas, no queda conectado ni trabajando junto con la nube en producción. Gracias a Docker, la misma imagen que pruebo en mi portátil es la que corre en la nube.

## 3. Almacenamiento en la nube

Para los PDF y las imágenes de los apuntes recomiendo **almacenamiento de objetos**, como Azure Blob Storage o Amazon S3. Son archivos no estructurados, y cada uno queda guardado como un objeto con sus metadatos y una URL propia, a la que la API accede por HTTP. Es el tipo de almacenamiento más barato por GB, crece sin límite práctico y tiene niveles (hot, cool, archive) para lo que casi no se consulta. Además puedo dejar el contenedor privado y compartir un archivo con un token SAS temporal. En MongoDB solo guardaría la URL del archivo dentro de la nota.

No usaría **bloques**, porque es un disco que se conecta a una sola VM y es más caro. Tampoco usaría **archivos** (Azure Files): sirve para carpetas compartidas por SMB/NFS entre servidores, y esta app no necesita eso.

## 4. Redes seguras y microservicios

La base de datos guarda lo más valioso de la aplicación. Si expongo el puerto 27017 a internet, cualquiera puede intentar conectarse, probar contraseñas o aprovechar una vulnerabilidad. De hecho, muchas filtraciones de datos han pasado por bases MongoDB expuestas sin protección.

Al dejarla en una red privada interna, solo la API puede llegar a ella, y la API se vuelve la única puerta de entrada controlada, con sus propias rutas y validaciones. Así reduzco la superficie de ataque y aplico el principio de mínimo privilegio y la defensa en profundidad.

En mi `docker-compose.yml` lo aplico así: el servicio `db-notas` **no tiene `ports`**, solo está en la red privada `red-notas` (tipo bridge), y la API lo encuentra por su nombre (`mongodb://db-notas:27017`) gracias al DNS interno de Docker. Desde afuera solo queda publicado el puerto 3000 de la API.
