"""Připomínky do kalendáře: pripominka/cs-18.ics atd. Čas je místní, takže platí v každém pásmu. Stačí spustit jednou, soubory se nemění."""
import os, pathlib
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent) / 'pripominka'; K.mkdir(exist_ok=True)
for l, n, p in (('cs', 'Nová lekce Jaktože…?', 'Dnešní lekce: https://jaktoze.cz/'), ('en', 'New Jaktože…? lesson', 'Today’s lesson: https://jaktoze.cz/')):
    for h in range(6, 23):
        R = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jaktoze.cz//Pripominka//CS', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', f'UID:denni-{l}@jaktoze.cz', 'DTSTAMP:20261231T000000Z', f'DTSTART:20270101T{h:02}0000', f'DTEND:20270101T{h:02}0500', 'RRULE:FREQ=DAILY', f'SUMMARY:{n}', f'DESCRIPTION:{p}', 'URL:https://jaktoze.cz/', 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', f'DESCRIPTION:{n}', 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '']
        (K / f'{l}-{h:02}.ics').write_bytes('\r\n'.join(R).encode())
