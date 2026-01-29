<script>
  import { RouterView, RouterContext } from "@dvcol/svelte-simple-router/components";
  import CharacterSheet from "./CharacterSheet.svelte";
  import SpellCasting from "./SpellCasting.svelte";
  import Index from "./Index.svelte";
  import icon from "./assets/Icon.svg"
  //import { languageStore } from "./lib/stores/languageStore.js";
  //import { languages } from "./lib/i18n/i18n.js";
  import Navbar from "./lib/components/Navbar.svelte";

  class MockHistory {
    constructor() {
      const currentHash = window.location.hash || '#/';
      this.stateData = null;
      this.history = [];
      this.currentIndex = -1;
      this.scrollRestoration = 'auto';
      this.pushState(null, '', currentHash);

      window.addEventListener('popstate', () => {
        const hash = window.location.hash.slice(1);
        const historyIndex = this.history.findIndex(entry => entry.url === hash);
        if (historyIndex !== -1 && historyIndex !== this.currentIndex) {
          this.currentIndex = historyIndex;
          this.stateData = this.history[historyIndex].state;
          this.dispatchPopState(this.stateData);
        }
      });
    }

    get length() { return this.history.length; }
    get state() { return this.stateData; }
    
    pushState(state, title, url) {
      if (!url) return;
      const hash = url.split('#')[1] || '';
      const routerState = { __SVELTE_SIMPLE_ROUTER_STATE__: state };
      this.history = this.history.slice(0, this.currentIndex + 1);
      this.history.push({ state: routerState, url: hash });
      this.currentIndex = this.history.length - 1;
      this.stateData = routerState;
      window.location.hash = hash;
    }
    
    replaceState(state, title, url) {
      if (!url) return;
      const hash = url.split('#')[1] || '';
      const routerState = { __SVELTE_SIMPLE_ROUTER_STATE__: state };
      this.history[this.currentIndex] = { state: routerState, url: hash };
      this.stateData = routerState;
      window.location.hash = hash;
    }
    
    back() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        const { state, url } = this.history[this.currentIndex];
        this.stateData = state;
        window.location.hash = url;
        this.dispatchPopState(state);
      }
    }
    
    forward() {
      if (this.currentIndex < this.history.length - 1) {
        this.currentIndex++;
        const { state, url } = this.history[this.currentIndex];
        this.stateData = state;
        window.location.hash = url;
        this.dispatchPopState(state);
      }
    }
    
    go(delta) {
      const newIndex = this.currentIndex + delta;
      if (newIndex >= 0 && newIndex < this.history.length) {
        this.currentIndex = newIndex;
        const { state, url } = this.history[newIndex];
        this.stateData = state;
        window.location.hash = url;
        this.dispatchPopState(state);
      }
    }

    dispatchPopState(state) {
      window.dispatchEvent(new PopStateEvent('popstate', { state }));
    }
  }

  const routes = [
    {
      name: "index",
      path: "/",
      component: Index,
    },
    {
      name: "character sheet", 
      path: "/:name/charactersheet",
      component: CharacterSheet,
    },
    {
      name: "spellcasting",
      path: "/:name/spellcasting",
      component: SpellCasting,
    },
  ];

  const options = {
    routes,
    hash: true,
    history: new MockHistory(),
    listen: 'history',
    base: '',
    force: true,
  };
</script>

<svelte:head>
  <link rel="icon" type="image/svg" href={icon}/>
  <title>Characters</title>
</svelte:head>


<RouterContext {options}>
  <Navbar/>
  <RouterView />
</RouterContext>
