import json
import sys

from Xlib import X, display
from Xlib.ext import xtest

BUTTONS = {"left": 1, "middle": 2, "right": 3, "back": 8, "forward": 9}


def main():
    screen = display.Display()
    if not screen.has_extension("XTEST"):
        sys.stderr.write("XTEST extension unavailable\n")
        sys.exit(1)

    sys.stdout.write("ready\n")
    sys.stdout.flush()

    for line in sys.stdin:
        try:
            message = json.loads(line)
            kind = message.get("type")
            if kind == "move":
                xtest.fake_input(screen, X.MotionNotify, x=int(message["x"]), y=int(message["y"]))
            elif kind == "key":
                keycode = screen.keysym_to_keycode(int(message["keysym"]))
                if not keycode:
                    continue
                xtest.fake_input(screen, X.KeyPress if message.get("down") else X.KeyRelease, keycode)
            elif kind in ("down", "up"):
                button = BUTTONS.get(message.get("button"), 1)
                xtest.fake_input(screen, X.ButtonPress if kind == "down" else X.ButtonRelease, button)
            else:
                continue
            screen.sync()
        except Exception as error:
            sys.stderr.write(f"{error}\n")
            sys.stderr.flush()


if __name__ == "__main__":
    main()
