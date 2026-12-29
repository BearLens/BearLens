# <img src="dist/brand-ko.webp" alt="BearLens · 아기곰 렌즈" width="200">

[English](README.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | 한국어

아기곰 렌즈는 평소 AI를 쓰는 습관으로 내 성격을 알아보는 3분 테스트예요. 일상 속 20가지 질문에 답해 보세요. 16가지 캐릭터 중 나와 가장 닮은 유형과 나의 숨은 모습을 알려 드려요.

## 온라인 체험

**[테스트 시작하기 →](https://bearlens.github.io/BearLens/?q=ko)**

답변은 내 브라우저에만 저장돼요. 회원 가입이나 API 키는 필요 없어요.

## 로컬에서 실행하기

Git과 Python 3을 설치한 뒤 터미널에서 다음 명령을 실행하세요.

```sh
git clone https://github.com/BearLens/BearLens.git
cd BearLens
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

브라우저에서 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)을 여세요. 별도의 빌드 과정은 필요 없어요.

---

[Developer guide](docs/DEVELOPMENT.en.md) · [Changelog](docs/CHANGELOG.en.md) · [Apache-2.0 license](LICENSE)
