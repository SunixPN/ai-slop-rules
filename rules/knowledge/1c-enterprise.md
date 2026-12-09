# 1C:Enterprise 8.3 development: sources in git, extensions, code standards, HTTP services, site exchange
applies_to: platform 8.3.2x, typical configurations on БСП (УТ, КА, ERP, УНФ, БП); Windows with the platform installed; the owner's infobase
verified: imported 2026-12-09
sources: aksilont/cc-1c-skills docs db-guide, cfe-guide, build-spec (MIT); DimonYarkin/1cSkills coding-standards, http-services, reports (facts only); its.1c.ru standards, v8.1c.ru

## The owner's part
- Platform and configuration licenses, access to the infobase (file path or server + base name, a user with administrative rights), a copy of the base for development — never work on the production base. The owner's 1C partner may own the configuration support: ask before changing a typical configuration.

## Dev cycle (no manual clicking in the Designer)
- Designer batch mode: `"<v8>\bin\1cv8.exe" DESIGNER /F "<file base dir>" (or /S "<server>\<base>") /N "<user>" /P "<pass>" /DisableStartupDialogs /Out "<log>"` plus one command:
  - dump sources: `/DumpConfigToFiles "<dir>"` (add `-update` for incremental with `ConfigDumpInfo.xml`);
  - load sources: `/LoadConfigFromFiles "<dir>"` (partial: `-files "<list>"`), then `/UpdateDBCfg` to apply to the database;
  - CF file: `/DumpCfg` / `/LoadCfg`; extensions: add `-Extension "<name>"`.
- Keep the XML dump in git; read the `/Out` log after every run (the exit code alone hides errors).
- Configuration repository (хранилище) bases: lock objects before a partial load (`/ConfigurationRepositoryLock`), a new object needs the root locked; a full load into a repository-bound configuration is refused.
- Newer platforms also have `ibcmd` (standalone server) for creating bases and loading configs without the Designer GUI.

## Change typical configurations with extensions (.cfe), not by editing
- Extension objects adopt the original ones; method interception with `&Перед`, `&После`, `&Вместо`, `&ИзменениеИКонтроль`; extensions survive vendor updates. Set the extension's compatibility mode and «безопасный режим» as the task needs (HTTP calls and files need it off — the owner's decision).

## Code standards (БСП style)
- Module areas: `#Область ПрограммныйИнтерфейс`, `СлужебныйПрограммныйИнтерфейс`, `ОбработчикиСобытий`, `СлужебныеПроцедурыИФункции`.
- Russian names, verbs for procedures, `Это…` for predicates, `Знач` for input parameters, comment blocks with `// Параметры:` and `// Возвращаемое значение:`.
- Queries: parameters via `Запрос.УстановитьПараметр()`, never string concatenation; aliases `КАК` for every column; temp tables `ПОМЕСТИТЬ ВТ_…`; no queries inside loops — one batch query.
- Errors: `ИнформацияОбОшибке()` into a variable, `ОбработкаОшибок.ПодробноеПредставлениеОшибки()`, write to `ЗаписьЖурналаРегистрации`, show users `ОбщегоНазначения.СообщитьПользователю()`.
- Client/server: heavy work `&НаСервереБезКонтекста`; minimize client↔server calls; use БСП subsystems instead of writing your own (печать, дополнительные отчеты и обработки, обмен).

## Integrations
- HTTP service (REST for a site or bot): configuration object «HTTP-сервис» with URL templates and methods; publish the base on a web server (Apache/IIS, `webinst` or the Designer «Публикация на веб-сервере»); basic auth with a dedicated 1C user with minimal rights; JSON via `ЗаписьJSON`/`ПрочитатьJSON`.
- Site ↔ 1C exchange for shops: CommerceML (Bitrix `/bitrix/admin/1c_exchange.php`, other CMS plugins) configured in 1C «Обмен с сайтом»; or OData (`/odata/standard.odata/`) for reading catalogs.
- External processors/reports (.epf/.erf) when the owner cannot change the configuration.

## Verify
- `/UpdateDBCfg` without errors in the log; «Проверка конфигурации» (`/CheckConfig`) clean; the feature runs in the client under a non-admin user; the exchange log shows no errors.

## Pitfalls
- A dump/load against the wrong base: always state the base path/name in the report.
- Editing a typical configuration directly breaks vendor updates — extensions only.
- Exchange with a site in both directions without a master for each field leads to overwritten prices/stock.
