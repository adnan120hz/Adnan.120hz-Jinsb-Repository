# Keyboard 1.0.4 audit
Adnan 2027-01-01 02:32 WIB: dark always. 1.0.3 light-adaptive box (0.93) removed.
Box always white 0.11 at slider alpha. Force overrideUserInterfaceStyle=2 on UIKeyboard root (probe F2A287AC: UIKeyboardAutomatic > UIKeyboardImpl > keys), UIKBInputBackdropView, UIKBBackdropView so glyphs/keys render dark-mode readable. Restore override 0 + original bg/alpha on disable.
CC Blur untouched: 1.3.7 sha256 fa9d45cafa6fb5d05b8a9586e98a99eca3cb57b17132738a779297865de545ab.
Package sha256 ff746fd5a89e16d91e17e9837f2aea68fa7d25f2fc3febd34be653c4b997f6f5. Not device-proven yet.
