# Configuração PWA - TradeVision AI

Este documento descreve a implementação do Progressive Web App (PWA) na aplicação TradeVision AI.

## ✅ O que foi implementado

### 1. Plugin PWA
- ✅ Instalado `vite-plugin-pwa` e `workbox-window`
- ✅ Configurado no `vite.config.ts` com todas as opções necessárias

### 2. Service Worker
- ✅ Service Worker configurado automaticamente pelo plugin
- ✅ Cache estratégico implementado:
  - Cache de assets estáticos (JS, CSS, HTML, imagens)
  - Cache de fontes do Google (CacheFirst - 1 ano)
  - Cache de APIs do Supabase (NetworkFirst - 5 minutos)

### 3. Web App Manifest
- ✅ Manifest configurado com:
  - Nome e descrição da aplicação
  - Ícones (quando disponíveis)
  - Tema e cores de fundo
  - Modo standalone
  - Orientação portrait

### 4. Meta Tags
- ✅ Meta tags PWA adicionadas no `index.html`
- ✅ Suporte para iOS (Apple)
- ✅ Suporte para Windows (Microsoft)
- ✅ Viewport otimizado para mobile

### 5. Componentes e Hooks
- ✅ Hook `usePWA` para gerenciar o service worker
- ✅ Componente `PWAPrompt` para notificações de atualização
- ✅ Integração no `App.tsx`

### 6. Arquivos de Configuração
- ✅ `browserconfig.xml` para Windows
- ✅ Tipos TypeScript configurados

## 📋 Próximos Passos

### Criar Ícones PWA

É necessário criar os seguintes ícones na pasta `public/`:

1. `pwa-64x64.png` - Ícone 64x64 pixels
2. `pwa-192x192.png` - Ícone 192x192 pixels  
3. `pwa-512x512.png` - Ícone 512x512 pixels
4. `maskable-icon-512x512.png` - Ícone mascarável 512x512 pixels

**Instruções detalhadas:** Veja `public/PWA_ICONS_README.md`

### Gerar Ícones Automaticamente

Você pode usar uma das seguintes ferramentas:

1. **PWA Builder Image Generator**: https://www.pwabuilder.com/imageGenerator
2. **PWA Asset Generator CLI**: 
   ```bash
   npm install -g @vite-pwa/assets-generator
   pwa-asset-generator <sua-imagem.png> public --icon-only
   ```

## 🚀 Funcionalidades do PWA

### Instalação
- Os usuários podem instalar a aplicação em seus dispositivos
- Funciona em desktop e mobile
- Modo standalone (sem barra do navegador)

### Funcionamento Offline
- Aplicação funciona offline após primeira visita
- Assets estáticos são cacheados
- APIs usam estratégia NetworkFirst (sempre tenta buscar online primeiro)

### Atualizações
- Notificação automática quando há nova versão
- Usuário pode escolher atualizar agora ou depois
- Atualização sem perder dados

### Performance
- Cache inteligente de recursos
- Carregamento mais rápido em visitas subsequentes
- Otimização de rede com estratégias de cache

## 🔧 Configurações

### Estratégias de Cache

1. **Assets Estáticos** (JS, CSS, HTML, imagens)
   - Cache permanente até nova versão

2. **Fontes do Google**
   - CacheFirst - Cache por 1 ano

3. **APIs Supabase**
   - NetworkFirst - Tenta rede primeiro, cache por 5 minutos

### Modo de Registro

O service worker está configurado com `registerType: "prompt"`, o que significa que:
- O navegador pedirá permissão ao usuário antes de instalar
- Mais controle para o usuário sobre quando instalar

## 📱 Testando o PWA

### Desenvolvimento
```bash
npm run dev
```
O service worker está habilitado em desenvolvimento (`devOptions.enabled: true`)

### Produção
```bash
npm run build
npm run preview
```

### Verificar Funcionalidades

1. **Manifest**: Acesse `http://localhost:8080/manifest.webmanifest`
2. **Service Worker**: Abra DevTools > Application > Service Workers
3. **Instalação**: Procure pelo botão de instalação no navegador (Chrome/Edge)
4. **Offline**: DevTools > Network > Offline, recarregue a página

## 🎨 Personalização

### Cores do Tema

Edite no `vite.config.ts`:
```typescript
theme_color: "#ffffff",        // Cor da barra de status
background_color: "#ffffff",   // Cor de fundo ao carregar
```

### Modo de Exibição

Atualmente configurado como `standalone`. Outras opções:
- `fullscreen` - Tela cheia
- `minimal-ui` - UI mínima do navegador
- `browser` - Navegador completo

## 📚 Referências

- [Vite PWA Plugin Documentation](https://vite-pwa-org.netlify.app/)
- [Web.dev - PWA](https://web.dev/progressive-web-apps/)
- [MDN - Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)