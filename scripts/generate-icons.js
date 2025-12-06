const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const logoPath = path.join(__dirname, '..', 'public', 'logo.png');
const publicDir = path.join(__dirname, '..', 'public');

// Verifica se o logo existe
if (!fs.existsSync(logoPath)) {
  console.error('❌ logo.png não encontrado em public/logo.png');
  process.exit(1);
}

// Função para gerar ícone
async function generateIcon(size, outputPath, options = {}) {
  try {
    await sharp(logoPath)
      .resize(size, size, {
        fit: 'contain',
        background: options.background || { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(outputPath);
    console.log(`✅ Gerado: ${path.basename(outputPath)} (${size}x${size})`);
  } catch (error) {
    console.error(`❌ Erro ao gerar ${outputPath}:`, error.message);
  }
}

// Função para gerar ícone mascarável (com padding)
async function generateMaskableIcon(size, outputPath) {
  try {
    const padding = Math.floor(size * 0.1); // 10% de padding
    const contentSize = size - (padding * 2);
    
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      }
    })
      .composite([
        {
          input: await sharp(logoPath)
            .resize(contentSize, contentSize, { fit: 'contain' })
            .toBuffer(),
          left: padding,
          top: padding
        }
      ])
      .png()
      .toFile(outputPath);
    console.log(`✅ Gerado: ${path.basename(outputPath)} (${size}x${size} mascarável)`);
  } catch (error) {
    console.error(`❌ Erro ao gerar ${outputPath}:`, error.message);
  }
}

// Função para gerar favicon ICO
async function generateFavicon() {
  try {
    // Gera um PNG 32x32 primeiro
    const png32 = path.join(publicDir, 'favicon-32x32-temp.png');
    await sharp(logoPath)
      .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(png32);
    
    // Para ICO, vamos apenas copiar o PNG 32x32 como favicon.ico
    // (A maioria dos navegadores modernos aceita PNG como ICO)
    const icoPath = path.join(publicDir, 'favicon.ico');
    fs.copyFileSync(png32, icoPath);
    fs.unlinkSync(png32);
    console.log('✅ Gerado: favicon.ico');
  } catch (error) {
    console.error('❌ Erro ao gerar favicon.ico:', error.message);
  }
}

async function main() {
  console.log('🎨 Gerando ícones PWA a partir de logo.png...\n');

  // Ícones PWA
  await generateIcon(64, path.join(publicDir, 'pwa-64x64.png'));
  await generateIcon(192, path.join(publicDir, 'pwa-192x192.png'));
  await generateIcon(512, path.join(publicDir, 'pwa-512x512.png'));
  
  // Ícone mascarável para Android
  await generateMaskableIcon(512, path.join(publicDir, 'maskable-icon-512x512.png'));

  // Favicons
  await generateIcon(16, path.join(publicDir, 'favicon-16x16.png'));
  await generateIcon(32, path.join(publicDir, 'favicon-32x32.png'));
  await generateFavicon();

  // Apple Touch Icon
  await generateIcon(180, path.join(publicDir, 'apple-touch-icon.png'), {
    background: { r: 255, g: 255, b: 255, alpha: 1 }
  });

  // Android Chrome Icons
  await generateIcon(192, path.join(publicDir, 'android-chrome-192x192.png'));
  await generateIcon(512, path.join(publicDir, 'android-chrome-512x512.png'));

  console.log('\n✨ Todos os ícones foram gerados com sucesso!');
  console.log('💡 Execute "npm run build" para atualizar o PWA com os novos ícones.');
}

main().catch(console.error);
