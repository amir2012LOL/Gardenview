#!/usr/bin/env python3
"""Собирает модули src/ в один HTML (без сборщиков и зависимостей)."""
import pathlib
root=pathlib.Path(__file__).parent
src=root/'src'
ORDER=['data','i18n','settings','save','audio','sprites','floors','ai','rules','lobby','input','ui','engine']
js='\n'.join((src/f'{n}.js').read_text() for n in ORDER)
js+="\nif(GV.isTouch)document.body.classList.add('touch');\nGV.game.boot();\n"
head=('<title>Gardenview</title>\n'
 '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&family=Rubik+Wet+Paint&display=swap">\n'
 f'<style>\n{(src/"style.css").read_text()}</style>\n')
body=(src/'body.html').read_text()+f'<script>\n{js}</script>\n'
(root/'dist').mkdir(exist_ok=True)
(root/'dist/artifact.html').write_text(head+body)
(root/'dist/gardenview.html').write_text('<!doctype html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+head+'</head><body>\n'+body+'</body></html>\n')
print('ok',len(js))
