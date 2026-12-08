# Changelog

Este arquivo registra as mudanças relevantes do Foundry Barbell.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Added

- Site em português, inglês e espanhol com planos, reservas e cadastro na newsletter.
- Notificações de reserva e newsletter pelo Mailtrap, com logo incorporada, HTML e texto puro.
- HTML pré-renderizado em português, sitemap, metadados sociais com imagem e controle de indexação por ambiente.
- Animações ao rolar e ao passar o mouse no hero, respeitando a preferência por movimento reduzido.
- Testes de integração, compatibilidade de e-mail, SEO, tamanho dos bundles e navegação no Chromium.

### Changed

- O cabeçalho destaca a seção selecionada em dourado.
- A imagem de produção usa Nginx e o Docker Compose executa a API de formulários em um serviço Node.js.

### Fixed

- O Nginx aguarda a API de formulários ficar pronta antes de iniciar no Docker Compose.

[Unreleased]: #unreleased
