# Playwright E2E-API Showcase

End-to-end UI and API test automation built with **Playwright** and **TypeScript**, using the **Page Object Model**.

| Suite | Application under test | What is covered |
|---|---|---|
| API | [Restful-Booker](https://restful-booker.herokuapp.com) | Auth token, then the booking lifecycle: create → read → update (with and without a token) → delete → confirm 404 |
| UI | [SauceDemo](https://www.saucedemo.com) | Login (standard and locked-out user), adding two distinct products to the cart, full checkout up to "Thank you for your order!" |

---

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 26.x | The version the CI pipeline uses |
| npm | 12.x (bundled with Node 26) | |
| Git | any recent version | To clone the repository |

Playwright, TypeScript and the browsers are installed locally. Nothing needs to be installed globally.

---

## Installation

**1. Install Node.js 26** (includes npm). With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 26
nvm use 26
```

**2. Clone the repository and install the dependencies**

```bash
git clone https://github.com/johanb21/Playwright_QA_E2E_Showcase.git
cd Playwright_QA_E2E_Showcase
npm ci
```

| Package | Purpose |
|---|---|
| `@playwright/test` | Test runner, assertions, fixtures, API client and HTML/GitHub reporters |
| `typescript`, `@types/node` | TypeScript compiler and Node type definitions |

**3. Install the browser**

```bash
npx playwright install chromium            # macOS / Windows
npx playwright install --with-deps chromium # Linux (also installs system libraries)
```

**4. Verify the installation**

```bash
npm run typecheck   # TypeScript compiles without errors
npx playwright test --list   # lists every test without running it
```

---

## Execution

All commands are run from the project root.

### Headless (default)

| Command | Runs |
|---|---|
| `npm test` | All specs (API + UI) |
| `npm run test:api` | API specs only (`tests/api`) |
| `npm run test:ui` | UI specs only (`tests/ui`). The `ui-setup` login project runs first automatically |

### Headed (a browser window is shown while the tests run)

| Command | Runs |
|---|---|
| `npm run test:headed` | All specs. Note: API specs never open a browser |
| `npm run test:ui:headed` | UI specs only |
| `npm run test:ui-mode` | Opens Playwright's interactive UI Mode to pick, watch and re-run tests |

### Type check

```bash
npm run typecheck
```

Runs `tsc --noEmit` over the specs, page objects, fixtures and config. Playwright strips types without checking them, so the CI pipeline runs this before the tests.

### Running a single spec or test

```bash
npx playwright test tests/ui/sauce-demo-checkout.spec.ts
npx playwright test -g "locked user"
```

### Overriding the target environments

```bash
SAUCE_DEMO_URL=https://my-env.example.com RESTFUL_BOOKER_URL=https://my-api.example.com npm test
```

### Test reports

Every run produces:

| Report | Location |
|---|---|
| Terminal summary | console (`list` reporter) |
| HTML report with screenshots and traces of failed tests | `reports/html/index.html`. Open with `npm run report` |
| Github | Runs only on CI, can be viewed on Github Actions pipeline |

`reports/`, `test-results/` and `.auth/` are git-ignored.

### Continuous integration

`.github/workflows/playwright.yml` ("Playwright E2E-API Showcase") runs on every push and pull request to `main` or `master`. Its `test` job:

1. installs the dependencies and Chromium;
2. runs the type check;
3. runs all specs headless, with failures annotated inline by Playwright's `github` reporter;
4. uploads the HTML report as an artifact.

---

## Framework architecture

### Folder structure

The framework is mainly based on the Page Object Model automation design pattern.

```
├── .github/workflows/playwright.yml  CI pipeline
├── playwright.config.ts              Projects (api, ui-setup, ui), timeouts, retries, reporters
├── tsconfig.json
├── tests/
│   ├── api/                          API specs (Restful-Booker)
│   └── ui/                           UI specs (SauceDemo) + auth.setup.ts (login once, save session)
├── pages/                            Page Objects, each one responsible for one screen of the web application
├── components/                       UI components that are shared by several Page Objects
├── api/
│   └── restful-booker.client.ts      Action class with one method per Restful-Booker endpoint
├── fixtures/                         Playwright fixtures that hand Page Objects and the API client to the specs
├── models/                           Typescript interfaces
│   ├── api/                          Restful-Booker types
│   ├── ui/                           SauceDemo types
│   └── shared/                       User Credentials and Test Data types
├── test-data/
│   ├── api/                          Test data for: Booking objects and API credentials
│   ├── ui/                           Test data for: SauceDemo Users and checkout Customer
│   └── index.ts                      Typed loaders that hand each test an isolated copy of the data
├── evidences/                        Screenshots attached to the Manual QA Bug Report
└── utils/
    ├── api.ts                        Restful-Booker API context setup (endpoints, status codes, headers)
    ├── env.ts                        Base URLs of both applications
    ├── auth-state.ts                 Path of the saved SauceDemo session per user
    ├── random.ts                     Random distinct sampling (product selection)
    └── text.ts                       Exact-text RegExp helpers for locators
```

### How the layers work together

```
spec (tests/)  ──fixture──>  page object  ──has──>  component
      │         ──fixture──>  RestfulBookerClient
     Reads
      └──── test-data / models
```

#### Page Objects (`pages/`)

- **`BasePage`** basic Abstract Class that stores the basic functionality for the other Page Objects:
  - `path`: the page's URL path;
  - `open()`: visits the page;
  - `getUrl()`: returns `baseURL + path`;
  - `waitUntilLoaded()`: waits until the URL matches and the page's own landmark element is visible. Every page transition goes through it, so tests never use fixed waits.
- **`StorePage`** extends `BasePage` for pages behind the login. It adds the shared header component and checks the page title.

Each page object follows the same structure:

- **Locators** are `protected readonly` `Locator` properties built in the constructor with test data attributes, for example:
  ```ts
  this.checkoutButton = page.getByTestId('checkout');
  ```
  Playwright locators are lazy: they are resolved every time an action or assertion uses them, so they never go stale.
- **Getters** named `get<ElementName>()` expose each locator to the specs, leaving them closed for modification outside the class. For example `getCheckoutButton()`.
- **Interactions** are `async` user interaction methods such as `logInWith()`, `addToCart()` and `clickCheckoutButton()`. They use the locators from its Page Object.
- **Instances:** On this Playwright solution, page objects are not singletons. Each test receives fresh instances, bound to its own `page` fixture, through the fixtures in `fixtures/pages.fixture.ts`.

**Locator strategy:** every locator prioritizes the usage of `data-test` attributes. `testIdAttribute: 'data-test'` is set in `playwright.config.ts`, so `page.getByTestId('checkout')` resolves to `[data-test="checkout"]`. Products are located by their exact name inside a `data-test` scope (`inventory-item` → `inventory-item-name`), and product-specific buttons use a `data-test` prefix match (`getByTestId(/^add-to-cart/)`) inside that product's card. No XPath or CSS-structure selectors are used.

#### Components (`components/`)

These are re-usable components across SauceDemo's web application that are implemented by several Page Objects.

- **`HeaderComponent`:** Present across all of SauceDemo's Page Objects behind the login. Contains: page title, cart link and cart badge.
- **`ProductListComponent`:** Listed products. Appears on: inventory, cart and checkout overview screens. It can: find a product's card by name, its quantity, and read the listed products.

#### Specs (`tests/`)

- **Scope:** each test case (`test()`) is atomic, meaning that it covers only one test scenario/workflow.
- **Assertions:** specs call Page Object / API client interactions for the testing logic and are directly responsible for the test assertions. UI assertions are web-first (`await expect(locator).toHaveText(...)`), so they retry until the condition is met or the timeout expires.

#### Fixtures (`fixtures/`)

On this framework, Playwright fixtures replace the Cypress custom commands:

| Fixture | Purpose |
|---|---|
| `loginPage`, `inventoryPage`, `cartPage`, `checkoutInformationPage`, `checkoutOverviewPage`, `checkoutCompletePage` | Page Objects built on the test's own `page` |
| `bookerApi` | `RestfulBookerClient` on a dedicated request context pointed at Restful-Booker, disposed after each test |

Specs import `test` and `expect` from `fixtures/index.ts`, which merges both fixture files with `mergeTests`.

#### API action class (`api/restful-booker.client.ts`)

| Method | Purpose |
|---|---|
| `requestToken(credentials)` | POST `/auth`, returns the raw response (used by the authentication test) |
| `authenticate(credentials)` | Gets a token and returns it. Fails fast if no token is returned |
| `createBooking(booking)` | POST `/booking` |
| `getBooking(id)` | GET `/booking/:id`. Doesn't fail on error statuses, so tests can assert a 404 |
| `updateBooking(id, booking, token?)` | PUT `/booking/:id`. Without a token it sends an unauthenticated request (negative test) |
| `deleteBooking(id, token)` | DELETE `/booking/:id` |

#### SauceDemo session (`tests/ui/auth.setup.ts`)

The `ui-setup` project logs `standard_user` in through the UI once, validates the `session-username` cookie and saves the browser state to `.auth/standard_user.json`. The cart and checkout specs load it with `test.use({ storageState })`, the Playwright equivalent of `cy.session`. The login spec does not load it, so it always starts logged out.

#### Test data (`test-data/` + `models/`)

- **Test data:** all input data (users, credentials, booking objects, customer details, etc) is stored as JSON and read through the typed loaders in `test-data/index.ts`.
- **Isolation:** each loader returns a deep copy (`structuredClone`), so a test can never change the data another test sees.
- **Types:** each JSON file has a corresponding Typescript interface inside `models/`, so type safety and data structuring can be reinforced across the framework.

#### Configuration (`playwright.config.ts`)

| Setting | Value |
|---|---|
| Projects | `api` (no browser), `ui-setup` (login), `ui` (Desktop Chrome, depends on `ui-setup`) |
| `baseURL` | SauceDemo (`SAUCE_DEMO_URL`). Restful-Booker (`RESTFUL_BOOKER_URL`) is set on the `bookerApi` request context |
| `testIdAttribute` | `data-test` |
| `retries` | 2 on CI, 0 locally |
| `trace` / `screenshot` | trace kept on first retries (no local retries), screenshots kept only for failed tests |
| Reporters | `list`, HTML and Github |

### Design decisions and notes:

Page Object Model was the main design pattern chosen for this framework:
- Each Page Object is responsible for a single web screen
- Page Objects are responsible for storing strong, reliable locators, as well as the available user interaction function that can be executed with such locators.
- Components that appear on multiple screens are stored under /components/ and used by several Page Objects.
- Tests are directly responsible for the test logic (by using the Page Objects, the API client, and test data) and for the corresponding assertions that ensure a proper coverage of the test scenario.
- Each test case (test()) is atomic, containing a single test scenario each.
- Playwright fixtures are used to hand Page Objects and the API client to the tests, instead of instantiating those contexts inside the specs.

After an architectural assessment, Screenplay pattern was ultimately not a fit for this automated solution, based on the requirements of the presented challenge. The Page Objects hold a small quantity of locators and logic, and there are not large sets of roles and user permissions. Hence, POM is a suitable design pattern that still ensures scalability, maintainability, and is easy to read for other engineers without over-engineering/unnecessary abstraction in the code.
In case Screenplay pattern should be implemented, a /screenplay folder should be created along with the subfolders: abilities, core, tasks, questions.

On this solution, different to Cypress which has Chainable commands, this framework is implemented by handling asynchronous code and return of promises (async/await).

The Restful-Booker requests were grouped into an Action class (`RestfulBookerClient`) since they are constantly reused across tests (in Cypress this was handled via Cypress Commands) and an instance of this RestfulBookerClient is sent to each test as a parameter inside the async funtion. Authentication and token retrieval are part of it to avoid dependency between tests (like relying on the Authentication test case to be successful in order to have the token for further tests like the Update test case).

A setup function was implemented on this Playwright version of the Automation showcase in order to handle authentication and save it into the BrowserContext's storage state to be re-used across tests. This runs before the UI tests are executed.

Bookings created during test execution are disposed in `afterEach`, including the one created by the POST test.

Typescript interfaces, const, and enums were implemented to reinforce data structures and type safety.

Typecheck was added for CI as an extra layer of validation, since Playwright does not type-check the tests when running them.

On most of the folders, there is an /api and a /ui subfolders available for easier readability of the framework.

Taking advantage of the native Playwright Trace, this was set to be saved on first retries in CI to further inspect flaky tests.
Also took advantage of Playwright's native reporters, including list, html, and Github reporter for Github Actions CI inspection.

**Important to notice**: Sauce Demo web app does not execute API requests on its workflows, so for true end-to-end coverage the ideal scenario would include waiting for the expected requests (`page.waitForResponse`) while triggering the UI actions, and validating them accordingly.

---

## Manual QA Bug Report (problem_user)

> Completed from manual exploratory testing of SauceDemo with `problem_user`.

### Bug #1

| Field | Value |
|---|---|
| **Title** | Product images are not rendered on the Inventory (main Products) page |
| **Description** | When `problem_user` logs into the application, the expected product images are not rendered on the landing page. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Wait to be redirected to the landing page.<br>3. Check whether the product images are rendered correctly. |
| **Expected Result** | Each product shows its correct product image. |
| **Actual Result** | All products show a placeholder image instead of their product images. |
| **Severity** | **Medium**: the user cannot identify the product they want by its image. |
| **Evidence** | [bug-1-product-images-not-rendered.png](evidences/bug-1-product-images-not-rendered.png) |

![Bug #1: placeholder images on the Products page](evidences/bug-1-product-images-not-rendered.png)

### Bug #2

| Field | Value |
|---|---|
| **Title** | Products on the Inventory (main Products) page open the wrong Product page |
| **Description** | When `problem_user` clicks a product on the landing page, they are redirected to the wrong Product page. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Click a product on the landing page.<br>3. Wait to be redirected to the Product page.<br>4. Check whether it is the Product page of the product that was clicked. |
| **Expected Result** | The user is redirected to the Product page of the product they clicked. |
| **Actual Result** | The user is redirected to a different product's page (e.g. clicking *Sauce Labs Bike Light* opens *Sauce Labs Bolt T-Shirt*). |
| **Severity** | **High**: the functionality is disrupted; the user cannot open the product they want, though they can still add products to the cart. |
| **Evidence** | [bug-2-incorrect-product-page-redirect.png](evidences/bug-2-incorrect-product-page-redirect.png) |

![Bug #2: clicking a product opens the wrong Product page](evidences/bug-2-incorrect-product-page-redirect.png)

### Bug #3

| Field | Value |
|---|---|
| **Title** | Last Name input on the Checkout: Your Information screen cannot be filled |
| **Description** | When `problem_user` fills in the checkout form, characters typed in the Last Name input clear the First Name input and are typed there instead. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Add a product to the cart from the landing page.<br>3. Click the cart icon in the upper-right corner.<br>4. On the Cart screen, click **Checkout**.<br>5. Type a value in the Last Name input. |
| **Expected Result** | The user can fill in the checkout form and continue to the next step of checkout. |
| **Actual Result** | Nothing can be typed in the Last Name input: each character clears the First Name input and is typed there instead. |
| **Severity** | **Critical**: the user is completely blocked from completing the order and payment workflow. |
| **Evidence** | [bug-3-lastname-input-fills-firstname.png](evidences/bug-3-lastname-input-fills-firstname.png) |

![Bug #3: Last Name input writes into First Name](evidences/bug-3-lastname-input-fills-firstname.png)

### Bug #4

| Field | Value |
|---|---|
| **Title** | Footer is misaligned on wide viewports |
| **Description** | When `problem_user` uses a viewport wider than 3000px, the footer is misaligned. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Change the viewport width to more than 3000px.<br>3. Check the footer's position. |
| **Expected Result** | The footer stays at the bottom of the page on every viewport. |
| **Actual Result** | The footer is misaligned on viewports wider than 3000px. |
| **Severity** | **Low**: visual defect only; no functionality is disrupted. |
| **Evidence** | [bug-4-footer-misaligned-wide-viewport.png](evidences/bug-4-footer-misaligned-wide-viewport.png) |

![Bug #4: footer misaligned at a 3500px-wide viewport](evidences/bug-4-footer-misaligned-wide-viewport.png)
