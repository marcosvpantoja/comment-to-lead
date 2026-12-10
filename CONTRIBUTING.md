# Como registrar a evolução

O projeto é um estudo de caso, então o histórico é parte do produto. Cada mudança deixa rastro em quatro lugares.

| O que mudou | Onde registrar |
|---|---|
| Qualquer alteração | **Commit** com assunto claro, no passado ou no imperativo, dizendo o que mudou (não "ajustes"). Autoria do dono, sem trailer de coautoria |
| Uma **decisão** de produto, arquitetura ou design (mudou de rumo) | Uma linha em [`docs/evolucao.md`](docs/evolucao.md): antes, depois, motivo e fonte |
| Uma **versão** nova | Entrada em [`CHANGELOG.md`](CHANGELOG.md), `version` no `package.json`, tag anotada e release no GitHub |
| O histórico completo | [`docs/linha-do-tempo.md`](docs/linha-do-tempo.md) e `.json`, gerados por `npm run timeline` |

## Publicar uma versão

```bash
# 1. Suba a versão no package.json (e no package-lock) e escreva a entrada no CHANGELOG.md
npm run timeline                      # atualiza docs/linha-do-tempo.md e .json
git add -A && git commit -m "Versão X.Y.Z: <resumo>"
git tag -a vX.Y.Z -m "vX.Y.Z · <resumo>"
git push origin main --tags
gh release create vX.Y.Z --title "vX.Y.Z · <resumo>" --notes-file <(trecho do CHANGELOG)
```

- **Escolha da versão:** `0.x` até a entrega 1 estar implementada. Mudança de funcionalidade sobe a segunda casa (`0.9.0` → `0.10.0`); correção sobe a terceira (`0.9.0` → `0.9.1`).
- **A tag marca o último commit da versão.** A linha do tempo é gerada antes do commit que a publica, então esse commit aparece na versão seguinte.
- A Vercel publica sozinha a cada push na `main`. O menu lateral do app mostra a versão e o commit que estão no ar.
- Nunca reescreva o histórico publicado. Se uma tag estiver errada, crie outra e explique no changelog.
