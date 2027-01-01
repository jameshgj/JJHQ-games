import pathlib
d = pathlib.Path(__file__).parent
page = (d / 'page.html').read_text().replace('/*SOUND*/', (d / 'sound.js').read_text())
(d / 'board/index.html').write_text(page)
(d / 'board/sound.js').write_text((d / 'sound.js').read_text())
print(len(page), 'bytes')
