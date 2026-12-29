# <img src="dist/brand-en.webp" alt="BearLens" width="200">

BearLens is a three-minute personality quiz about how you use AI. Answer 20 everyday questions to find your match among 16 illustrated characters and discover your hidden side.

## Try it online

**[Open BearLens →](https://bearlens.github.io/BearLens/)** · [See a sample poster](docs/BOSS-en.png)

Your answers stay in your browser. Save your result as a PNG poster or share it with friends. No account or API key required.

## Run locally

With Git and Python 3 installed, run these commands in a terminal.

```sh
git clone https://github.com/BearLens/BearLens.git
cd BearLens
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser. No build step is required.

---

[Developer guide](docs/DEVELOPMENT.en.md) · [Changelog](docs/CHANGELOG.en.md) · [Apache-2.0 license](LICENSE)
