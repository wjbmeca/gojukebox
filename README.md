# GoJukebox — High-Perf PWA Music Player

Player de música com equalizador avançado, espectro em cromo, download real via Cobalt e core em Rust/WASM.

## Stack

- Expo Web (React Native Web)
- Zustand
- FlashList
- Reanimated + expo-image
- Rust → WASM (FFT + processamento)
- Cobalt para downloads
- SQLite (preparado)

## Cores

- Fundo: `#000000`
- Primária (predominante): Laranja Koenigsegg `#FF4500`
- Espectro / EQ: Cromo Prata `#E5E8E8`
- Detalhes: Titânio Pagani `#C5A059`
- Verde Camaleão `#00A86B` (uso mínimo)

## Build no Termux

```bash
# 1. Instalar dependências (se ainda não tiver)
pkg install nodejs rust wasm-pack binaryen

# 2. Entrar no projeto
cd gojukebox
npm install

# 3. Build completo
npm run full_production_build
```

## Development Build (Android)

```bash
npx eas build --platform android --profile development
```

Instale o APK e habilite fontes desconhecidas / modo desenvolvedor.

## Scripts

| Comando | Função |
|---------|--------|
| `npm run build_wasm` | Compila Rust → WASM |
| `npm run optimize_wasm` | Otimiza com wasm-opt -O4 |
| `npm run build_pwa` | Exporta PWA |
| `npm run full_production_build` | Pipeline completo |

## Telas

1. Player (capa + espectro + controles)
2. Equalizador gráfico (30 bandas + knobs + presets)
3. Biblioteca
4. Busca + Download real
5. Fila
6. Histórico
7. Ajustes

## Observação sobre download

Os downloads usam instâncias públicas do Cobalt. Use apenas para conteúdo que você tem direito de baixar.
