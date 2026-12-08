# Isle.io Client

The client is a front-end interface for interacting with the game.

The game client is written in the **typescript** language.

## Build Instructions

Run <code>npm run build:web</code> to build a web version of the game client.

Run <code>npm run build:app:\<os\></code> to build an executable application version of the game client. The supported OS can be:
- <code>windows</code>
- <code>macos</code>
- <code>linux</code>

## Runtime

The client is run through the <code>Game</code> class's <code>init</code> method, defined in the file <code>src/common/Game.ts</code>. 

The init method accepts platform-dependent implementations of various interfaces. These implementations are either **web implementations** or **app implementations**.

### src/web/

The web implementation is loaded through the website in your browser, contained within a little canvas window. The web implementation for the game's renderer handles drawing the game to that canvas window.

The class file for the web implementation is <code>./web/WebGameClient.ts</code>.

### src/app/

The app implementation is loaded directly through a <code>.exe</code> app which opens a window through an <code>IWindowManager</code> object, defined in the interface class file <code>./app/window/IWindowManager.ts</code>.

A different window manager implementation is defined for each major operating system (Windows, MacOS, Linux), falling back to the Linux implementation when the operating system is not recognized. The class files for these window manager implementations are <code>./app/WindowsWindowManager.ts</code>, <code>MacOSWindowManager.ts</code>, and <code>LinuxWindowManager.ts</code> respectfully.

The class file for the app implementations are in <code>./app/\<os\>/AppGameClient.ts</code>.
