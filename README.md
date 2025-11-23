# P2 - App de Previsão do Tempo (React Native / Expo)

**Estudante:** Hygor Rasec  
**Curso:** Engenharia de Software (8º período)  
**Disciplina:** Laboratório de Desenvolvimento de Aplicativos Nativos  
**Professor:** Fabrício Dias - Univassouras, Campus Maricá

Aplicativo simples que consulta a API pública do Open-Meteo (sem chave) e exibe dados básicos para uma cidade digitada pelo usuário.

## Tecnologias
- React Native com Expo (gerenciado)
- Fetch API nativo para requisições HTTP
- Estilos com `StyleSheet`

## Requisitos para rodar
- Node.js 18+ e npm instalados
- Expo CLI (instalado automaticamente ao rodar `npm start`)
- Dispositivo ou emulador Android/iOS com o app Expo Go, ou navegador para rodar a versão web

## Passo a passo de instalação
1. **Instalar dependências**
   ```bash
   npm install
   ```

2. **(Opcional) Limpar caches**
   - Se já havia rodado o projeto, use `expo start -c` para garantir que os novos assets sejam reprocessados.

3. **Iniciar o app**
   ```bash
   npm start
   ```
   - No menu do Expo, escolha:
     - `w` para abrir no navegador, ou
     - `a` para Android (emulador ou Expo Go), ou
     - `i` para iOS (macOS com simulador ou Expo Go).

## Como usar
1. Abra o app e digite o nome da cidade (ex.: `Maricá, Rio de Janeiro`).
2. Toque em **Buscar**.
3. O app exibe:
   - Nome da cidade e país
   - Temperatura atual (°C)
   - Descrição breve do clima (português)
   - Ícone em forma de emoji representando o clima
   - Velocidade do vento (m/s)

## Passo a passo da funcionalidade
1. **Entrada de dados:** campo `TextInput` captura o nome da cidade.
2. **Geocoding:** consulta `geocoding-api.open-meteo.com/v1/search` para obter latitude/longitude da cidade.
3. **Requisição de clima:** usa `api.open-meteo.com/v1/forecast` com `current_weather=true`, `temperature_unit=celsius` e `windspeed_unit=ms`.
4. **Tratamento de resposta:** mapeia `weathercode` para descrição/emoji e normaliza os dados relevantes.
5. **Exibição:** renderiza card com nome, temperatura, descrição, emoji do clima e velocidade do vento.
6. **Estados de UI:** loading com `ActivityIndicator`, mensagens de erro amigáveis e limpeza automática do teclado após buscar.

## Estrutura de arquivos
- `App.js`: tela principal com UI, busca, tratamento de erros e exibição dos dados.
- `app.json`: configuração do Expo (nome, ícones, splash).
- `package.json` / `babel.config.js`: dependências e presets.
- `assets/`: ícones e imagens de splash (placeholders simples para evitar falhas no build).

## Decisões de implementação
- **API sem chave:** Open-Meteo não exige key, evitando erros 401.
- **Geocoding embutido:** mesma API converte nome da cidade em lat/lon.
- **Ícones de clima:** emojis simples para evitar dependências extras e garantir compatibilidade.
- **Unidades:** Celsius e m/s para vento.
- **Tratamento de erros:** mensagens específicas para cidade não encontrada e erros genéricos da requisição.

## Testes
- Não há suíte de testes automatizados neste MVP. Recomenda-se validar manualmente:
  - Cidade válida (exibe dados)
  - Cidade inexistente (mostra erro)
  - Campo vazio (mensagem de validação)

## Comandos úteis
- `npm start` — inicia o servidor do Expo.
- `npm run android` — abre direto no Android.
- `npm run ios` — abre direto no iOS.
- `npm run web` — roda em modo web.
