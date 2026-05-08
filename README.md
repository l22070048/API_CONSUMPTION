## Para empezar

1. Instalar las dependencias

   ```bash
   npm install
   ```

2. Iniciar la app

   ```bash
   npx expo start
   ```

## Implementación de la API de Rick y Morty

Este proyecto consume la API pública de Rick y Morty desde [`services/api.ts`](services/api.ts). La base de la integración es `fetch()` junto con `async/await` para hacer las peticiones HTTP y convertir la respuesta JSON en objetos tipados de TypeScript.

### Estructura de la capa de datos

- `Character`, `Location` y `Episode` definen la forma de cada recurso que devuelve la API.
- `ApiResponse<T>` modela las respuestas paginadas de la API, que incluyen `info` y `results`.
- `CharacterFilters` concentra los filtros permitidos para la búsqueda de personajes: nombre, estado, especie y género.

### Endpoints utilizados

- `getCharacters(page, filters)` consulta `/character/` con paginación y filtros por query string.
- `getCharacterById(id)` consulta `/character/:id` para la pantalla de detalle.
- `getLocations(page)` consulta `/location/` con paginación.
- `getEpisodes(page)` consulta `/episode/` con paginación.

### Comportamiento de la integración

- Cuando la API responde con `404` en la búsqueda de personajes, la app lo interpreta como “sin resultados” y devuelve una lista vacía en lugar de romper la pantalla.
- En el resto de errores HTTP se lanza una excepción para que la interfaz muestre un estado de error.
- La pantalla de personajes combina búsqueda por nombre, filtro por estado y paginación infinita.
- La pantalla de ubicaciones también usa paginación y carga incremental.
- La pantalla de episodios descarga todas las páginas disponibles y luego agrupa los resultados por temporada.

### Hook de consumo

[`hooks/useApi.ts`](hooks/useApi.ts) centraliza el estado de carga, error y datos para pantallas que consumen un recurso individual. Su interfaz devuelve:

- `data`: resultado de la petición o `null` mientras no llegue la respuesta.
- `loading`: indicador de carga inicial.
- `error`: mensaje legible en caso de fallo.
- `refetch()`: función para repetir la consulta manualmente.

En el detalle de personaje, este hook se usa para pedir un personaje por ID desde la ruta dinámica `[id]`.

### Flujo en pantallas

- [`app/(tabs)/index.tsx`](app/%28tabs%29/index.tsx) obtiene personajes, aplica filtros y resuelve paginación con `FlatList`.
- [`app/(tabs)/episodes.tsx`](app/%28tabs%29/episodes.tsx) recorre todas las páginas de episodios y construye secciones por temporada.
- [`app/(tabs)/explore.tsx`](app/%28tabs%29/explore.tsx) muestra ubicaciones con el mismo patrón de carga incremental.
- [`app/character/[id].tsx`](app/character/%5Bid%5D.tsx) usa `useApi()` para cargar el detalle completo de un personaje y renderizar su perfil.

