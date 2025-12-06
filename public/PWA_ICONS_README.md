# Ícones PWA - TradeVision AI

Este documento explica como criar os ícones necessários para o PWA.

## Ícones Necessários

O PWA precisa dos seguintes ícones na pasta `public/`:

1. `pwa-64x64.png` - Ícone 64x64 pixels
2. `pwa-192x192.png` - Ícone 192x192 pixels
3. `pwa-512x512.png` - Ícone 512x512 pixels
4. `maskable-icon-512x512.png` - Ícone mascarável 512x512 pixels (importante para Android)

## Como Criar os Ícones

### Opção 1: Usando uma Ferramenta Online

1. Acesse https://www.pwabuilder.com/imageGenerator
2. Faça upload da sua imagem/logo (recomendado: 512x512 ou maior)
3. Baixe os ícones gerados
4. Renomeie e coloque na pasta `public/`

### Opção 2: Usando PWA Asset Generator (CLI)

1. Instale: `npm install -g @vite-pwa/assets-generator`
2. Execute: `pwa-asset-generator <sua-imagem.png> public --icon-only`
3. Os ícones serão gerados automaticamente

### Opção 3: Criar Manualmente

1. Crie uma imagem base de 512x512 pixels
2. Use uma ferramenta de edição de imagem para redimensionar:
   - 64x64 pixels → `pwa-64x64.png`
   - 192x192 pixels → `pwa-192x192.png`
   - 512x512 pixels → `pwa-512x512.png`
   - 512x512 pixels (com padding de 10% para máscara) → `maskable-icon-512x512.png`

## Requisitos do Ícone Mascarável

O `maskable-icon-512x512.png` deve ter:
- Conteúdo importante centralizado em 80% da imagem (deixando 10% de padding em cada lado)
- Isso permite que sistemas como Android cortem o ícone em diferentes formas sem perder conteúdo importante

## Nota

Enquanto os ícones não forem criados, o PWA ainda funcionará, mas pode mostrar um ícone padrão do navegador.