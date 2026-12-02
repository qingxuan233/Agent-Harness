<!-- Part 2/3 of paper-swesmith -->

This strategy is illustrated in Figure 14.

Figure 14:
Workflow to generate bugs via procedural modifications.
Per function/class, the source code is first convert into an ast.
The modification then mutates the ast (e.g. removes an assignment statement).
The ast is then converted back into source code with the specific modification introduced.

Similar to the workflow for generating bugs with an LM, we first identify all functions or classes in a repository.
Per procedural modification, we first impose a set of criteria that filters out any candidates for which the modification would be impossible.
For instance, if the procedural modification removes a random conditional from a function, the modification’s criteria will filter out any candidates that are not functions or do not have a conditional.
For the remaining candidates, the procedural modification is applied with controlled likelihood, where likelihood is a fraction indicating how often the procedural modification is applied within a candidate.
For example, if the procedural modification removes a random function with a likelihood of 0.50.5, then for every conditional declared within the function, there is a 5050% chance it gets removed.
We introduce likelihood so procedural modifications do not lead to changes that are too difficult.
Finally, the modified ast is converted back into source code.

Table 7 is a complete list of filtering criteria that is used for any procedural modification.
For the filter_min_complexity and filter_max_complexity criteria, we define a simple definition of “complexity” as a sum of the number of conditional blocks, loops, boolean operators, exception handling blocks, and comparison operators in a function.
The purpose of filter_min_complexity is to remove both simple, uninteresting functions (e.g. getter, setter methods) from consideration.
filter_max_complexity is occasionally used to avoid changing long, monolithic functions.

Index
Criteria
Description

1
filter_functions
Is the ast a function definition

2
filter_classes
Is the ast a class definition

3
filter_classes_has_base
Is the ast a class definition with parents

4
filter_loops
Does the ast contain a For or While loop?

5
filter_conditionals
Does the ast contain a conditional block?

6
filter_assignments
Is the ast a function def. with assignments?

7
filter_wrappers
Does the ast contain try or with blocks?

8
filter_if_else
Does the ast contain an if-else block?

9
filter_operators
Does the ast contain binary, boolean operators?

10
filter_min_complexity
Is the ast ≥\geq a complexity score?

11
filter_max_complexity
Is the ast ≤\leq a complexity score?

Table 7:
Pool of criteria used to filter for functions or classes with specific properties.
Per procedural modification, a subset of these criteria is first used to filter functions and/or classes from a codebase.
The modification is then run on the remainder.

Table 8 is an exhaustive list of all procedural modifications used to create bugs in a codebase.

Procedural Modification
Criteria
Description

Class
Remove Functions
2, 10
Removes method(s) + reference(s).

Remove Parent
3, 10
Removes base class from class header.

Shuffle Methods
2, 10
Shuffles method definitions in a class.

Control
Invert If/Else
8
Inverts the if-else bodies of a condition.

Flow
Shuffle Lines
11, 12
Shuffles the lines of a function.

Expressions
Change Constants
1, 9, 10
±1\pm 1 to a constant numeric value.

Break Chains
1, 9, 10
Removes operator(s), operator(s).

Swap Operands
1, 9, 10
Mixes order of operands.

Change Operator
1, 9, 10
Changes operator(s) (e.g. ++ to −-).

Removal
Loops
1, 4, 10
Remove loops (e.g. for, while).

Conditionals
1, 5, 10
Remove conditionals (if).

Assignments
1, 6, 10
Remove assignment statements.

Wrappers
1, 7, 10
Remove exception (try), context (with).

Table 8:
The 1313 procedural modification techniques we use to create bugs in a codebase.
The “Criteria” column contains indices referencing the corresponding filter defined in Table 7.
There are four informal categories — Class, Control Flow, Expressions, Removal — which indicates the general type of modification being made.

### B.3 Combine Bug Patches

We discuss the two strategies we use to combine bug patches from the same file or the same module.
In practice, we combine LM and procedurally generated bugs that have been validated successfully as usable task instances.

Figure 15:
Workflow to generate bugs by combining bug patches.
We take nn patches (generated using an LM or procedural modification), then sequentially apply each bug patch to the codebase.
If all individual patches apply successfully, we save the resulting single patch which now represents all nn bugs combined.

From the same file. If two or more functions are defined within a single file, this strategy merges the function-level bug patches together.
Given nn function-level bugs and kk as the number of bugs to combine, there are (nk){n\choose k} unique file-level candidate bug patches, which can be a large search space to cover.
To make the search space tractable, ensure no single function-level bug is repeatedly used, and generate instances that reliably have 11+ Fail to Pass tests, we implement the following approach described in Algorithm 1.

            c​o​d​e​b​a​s​ecodebase,
b​u​g​sbugs; n​u​m​_​b​u​g​snum\_bugs, l​i​m​i​t​_​p​e​r​_​f​i​l​elimit\_per\_file; m​a​x​_​c​o​m​b​o​smax\_combos

            m​i​n​_​b​u​g​smin\_bugs ≥\geq 2;

            m​a​x​_​b​u​g​smax\_bugs ≥\geq m​i​n​_​b​u​g​smin\_bugs;

            procedure CombineFileBugs

              for each f​i​l​efile in c​o​d​e​b​a​s​ecodebase do

               f​i​l​e​_​b​u​g​sfile\_bugs ←\leftarrow bugs that apply to f​i​l​efile

               c​o​m​b​i​n​a​t​i​o​n​scombinations ←\leftarrow get_combos(f​i​l​e​_​b​u​g​sfile\_bugs, n​u​m​_​b​u​g​snum\_bugs, m​a​x​_​c​o​m​b​o​smax\_combos)

               for each c​o​m​b​ocombo in combinations do

                 Apply c​o​m​b​ocombo to c​o​d​e​b​a​s​ecodebase

                 if success then

                  Save c​o​m​b​ocombo to disk

                  if l​i​m​i​t​_​p​e​r​_​f​i​l​elimit\_per\_file reached then

                    break

                  end if

                  c​o​m​b​i​n​a​t​i​o​n​scombinations ←\leftarrow [c for c in c​o​m​b​i​n​a​t​i​o​n​scombinations if c ∩\cap c​o​m​b​ocombo =∅=\emptyset]

                 end if

               end for

              end for

            end procedure

Algorithm 1  Combine multiple patches from the same file.

For each file in a codebase, we first identify the function-level bugs (or bug patches) that edit that file.
The pool of bugs we draw from have been validated, meaning we have already ensured there is 11+ Fail to Pass test(s) associated with the bug.
From these pool of file_bugs, the get_combos function then generates up to max_combos sets of bugs, where the size of each set is num_bugs.
For each combo, or set of bugs, the bugs are applied to the codebase one by one.
If all patches are successfully combined, this means they were successfully merged, and the merged patch, which consists of multiple function-level bugs, is saved and re-validated as a single bug.
Merging patches occasionally fails if there is an overlapping conflict between two files, akin to a merge conflict with git; this usually happens when a function is declared within another.
To ensure a function-level bug is only used once, any remaining bug sets in combinations using any patch in combo are removed.

The limit_per_file and max_combos parameters prevent any one file from being over-represented and constrains an otherwise combinatorial large search space.
We run this algorithm across all codebase files, typically setting num_bugs=[2,4]=[2,4], limit_per_file=3=3, max_combos=40=40.
Decreasing num_bugs or increasing the other three parameters improves the yield.

From the same module. There are several ways one could imagine composing function-level bugs from multiple bugs, such as combining those that break the same test or have a programmatic relationship (e.g. function a calls function b).
We found a relatively straightforward and effective approach to be combining files that edit the same “module”.
By “module” we are referring to a subdirectory within the source code (e.g. sklearn/feature_extraction, astropy/convolution).
Out of all SWE-bench instances that edit 22+ files, 7575% modify files within the same submodule, suggesting a high degree of intra-module code changes.
The implementation for our approach is described in Algorithm 2

            b​u​g​sbugs; n​u​m​_​b​u​g​snum\_bugs; l​i​m​i​t​_​p​e​r​_​m​o​d​u​l​elimit\_per\_module; m​a​x​_​c​o​m​b​o​smax\_combos; d​e​p​t​hdepth

            n​u​m​_​b​u​g​snum\_bugs ≥\geq 2;

            procedure CombineModuleBugs

              m​a​p​_​p​a​t​h​_​t​o​_​b​u​g​s←{}map\_path\_to\_bugs\leftarrow\{\}

              for each b​u​gbug in b​u​g​sbugs do

               p​a​t​h←path\leftarrow get_path_from(bug)

               m​a​p​_​p​a​t​h​_​t​o​_​p​a​t​c​h​e​s​[p​a​t​h]←[b​u​g]map\_path\_to\_patches[path]\leftarrow[bug]

              end for

              Collapse nested paths based on d​e​p​t​hdepth

              for all (p​a​t​h,p​a​t​c​h​e​s)(path,patches) in m​a​p​_​p​a​t​h​_​t​o​_​p​a​t​c​h​e​smap\_path\_to\_patches do

               c​o​m​b​i​n​a​t​i​o​n​scombinations ←\leftarrow get_combos(patches, n​u​m​_​b​u​g​snum\_bugs, m​a​x​_​c​o​m​b​o​smax\_combos)

               for each c​o​m​b​ocombo in c​o​m​b​i​n​a​t​i​o​n​scombinations do

                 Apply c​o​m​b​ocombo to c​o​d​e​b​a​s​ecodebase

                 if success and num_files_changed(combo) ≥2\geq 2 then

                  Save c​o​m​b​ocombo to disk

                  if l​i​m​i​t​_​p​e​r​_​m​o​d​u​l​elimit\_per\_module reached then

                    break

                  end if

                  c​o​m​b​i​n​a​t​i​o​n​scombinations ←\leftarrow [c for c in c​o​m​b​i​n​a​t​i​o​n​scombinations if c ∩\cap c​o​m​b​ocombo =∅=\emptyset]

                 end if

               end for

              end for

            end procedure

Algorithm 2  Combine multiple patches from the same module.

The implementation for this approach is similar to Algorithm 1 with two key changes.
First, we do not do file-by-file or folder-by-folder traversal.
Instead, using the diff patches, we create a dictionary map_path_to_bugs that mimics the file structure of a codebase.
For example, if bug modifies path a/b/c/d.py, it is represented as map_path_to_bugs[a][b][c][d.py] == [bug].
Additional bugs that modify the same path are appended to the list.
Since every bug is a function-level bug, there will never be a bug registered in multiple lists.
We then “collapse” up to depth indices.
So for instance, at depth =3=3, the above data structure is collapsed into map_path_to_bugs[a/b/c][d.py] == [bug].
Finally, any nested dictionaries are collapsed into a single list of patches (e.g. map_path_to_bugs[a/b/c] == [bug]).
Mirroring the procedure in Algorithm 1, we then iterate across this dictionary’s values (lists of bugs).
Second, we only save patches that modify 2+2+ files; aggregate bugs (represented by combo) modifying a single file are not considered.

Again, we run this strategy across all 100100 repositories, with parameters num_bugs=[2,5]=[2,5], limit_per_module=10=10, max_combos=100=100, and depth=2=2.
Reducing num_bugs, depth and increasing the other parameters yields more bugs.
We choose a depth of 22 because empirically, we find that meaningful modules are usually declared as immediate sub-folders of the main source code folder (e.g. in sklearn/feature_extraction, sklearn is the source code folder while feature_extraction is the module).
A shallower depth leads to less meaningful groupings, while yield decreases significantly for every increased level of depth, particularly for smaller repositories.

### B.4 Pull Request Mirroring

We finally discuss the fourth and last strategy for generating bugs - mirroring real world pull requests (PR).
We visualize this process in Figure 16.

Figure 16:
Workflow to generate bugs by reverting changes made in the diff patch corresponding to a real GitHub pull request (PR).
Given the patch and the files modified by the patch, we prompt the LM to generate a complete rewrite of each file that reverses the changes made in the PR.
The changes are applied to the codebase, and we extract the patch, which now captures the reversal of the PR changes.

Why use an LM?
When we initially implemented this approach, we attempted to directly perform a git apply --reverse [patch] on the codebase.
However, for the large majority of patches, this fails.
We performed troubleshooting by inspecting 100100 PR patches on the sqlfluff/sqlfluff repository, leading us to two observations.

- 1.

The majority of these PRs reflect changes that remain present in the codebase today (making the bug creation promising).

- 2.

However, many patches can not be reversed because the exact location (e.g. lines, file) of the relevant code changed because of other changes.

Therefore, we employ LMs to perform patch reversal, and find that reasoning models (e.g. o3-mini (OpenAI, 2024b)) are particularly effective.

Description of method. We follow SWE-bench’s methodology for crawling PRs created January 1st, 2023 and onwards, with minor and arbitrary exceptions for some repositories where we crawl older PRs as well.
Per PR, we iterate across the file(s) changed by the patch.
Per file, we prompt an LM with the file-specific changes from the patch along with the file’s source code in the current state of the repository (not the repository’s state corresponding to when the PR was applied, referred to as the base_commit in SWE-bench).
The LM is asked to generate a rewrite of the file that reverts the changes reflected in the PR.
We aggregate the changes across all file(s) into a single patch.

Because we are interested in problems that our expert trajectory generation method (SWE-agent + Claude 3.7 Sonnet) has a chance of solving, we do not attempt to reproduce PRs that change more than 88 files.
This constraint is imposed because no SWE-bench instance that edits more than 66 files has ever been solved (Jimenez et al., 2024a).

How well does PR mirroring work? We scrape the PRs corresponding to 100100 randomly selected SWE-bench task instances from the django/django GitHub repository and attempt to recreate these task instances with SWE-smith’s collection process.
We successfully recovered 9292 of 100100 task instances.
Of these, 8484 break identical F2P test(s), with the remaining 88 breaking a subset because some tests were removed over time.
This sanity check gives us confidence that the PR mirroring strategy lives up to its name.

Comparison to SWE-bench. This approach has several benefits and drawbacks compared to SWE-bench’s collection pipeline.
First, it removes the need to create instance-specific Docker images — all PRs are mirrored against the same version of a repository.
This also implies that there is no need to write installation specifications for past versions of a repository, which is typically the most laborious step in task construction with SWE-bench.
Finally, this strategy also allows us to loosen the requirements on what PRs we attempt to convert into a task instance.
In SWE-bench, the core requirements for what PRs to attempt to convert into a task instance include:

- 1.

It must edit 1+1+ code files (e.g. not just .md, .rst files).

- 2.

It must reference 1+1+ GitHub issues, which serves as the problem statement.

- 3.

It must edit 1+1+ testing related files (1+1+ files with a test-adjacent keyword in it).

With this collection strategy and SWE-smith’s focus on training data, the second and third requirements are no longer necessary.
If there is no associated issue, issue text can simply be generated.
If the patch does not contain any testing related changes, this is tolerable, as the validation stage will determine whether the PR breaks any tests.
With these considerations, we purport that SWE-smith’s PR mirroring strategy can re-purpose a higher percentage of real world code changes for training purposes.

The main downside is that the rest of the repository is out of sync with the state of the codebase when the PR was applied.
As a result, it’s possible that changes in the behavior of the rest of the codebase may affect the issue’s reproducibility or the accuracy of the issue description (e.g. line numbers referenced in the issue text are likely somewhat off with respect to the codebase).
However, a simple mitigation for this is to create a Docker image for a repository at an earlier commit that’s closer to the original creation date of the issue.
While we do not carry out a targeted experiment, we hypothesize that using SWE-smith, we would be able to reproduce SWE-bench entirely with 1010x less human hours with an estimated 22942294 x $0.0550.055 = $126.17126.17 in costs.

## Appendix C Dataset Statistics

We present additional breakdowns and analyses of the SWE-smith dataset, focusing on the kinds of repositories and bugs that are represented.

Repository categorization.
We present an exhaustive list of repositories used in SWE-smith in Table 9.
We categorize the repositories into seven general buckets: Data Parsing and Transformation (3939), Web & API Development (1111), Code Quality & Testing (1212), Visualization & Presentation (88), System Tools & Protocols (1717), Natural Language Processing (77), and Miscellaneous (66).
The categorizations were performed by first, determining an appropriate set of categories based on manual inspection supported by the descriptions and GitHub topics associated with each repository.
After settling upon the buckets, we asked GPT-4o to provide a label based on the repository’s metadata and README dump.
SWE-smith represents a wider and more variegated coverage of software tools and applications compared to any prior works.

Repository

Description

Code Quality and Testing

PyCQA/flake8

flake8 is a python tool that glues together pycodestyle, pyflakes, mccabe, and third-party plugins to check the style and quality of some python code.

Suor/funcy

A fancy and practical functional tools

adrienverge/yamllint

A linter for YAML files.

agronholm/typeguard

Run-time type checker for Python

cknd/stackprinter

Debugging-friendly exceptions for Python

cool-RR/PySnooper

Never use print for debugging again

getmoto/moto

A library that allows you to easily mock out tests based on AWS infrastructure.

pylint-dev/astroid

A common base representation of python source code for pylint and other projects

pytest-dev/iniconfig None
pytest-dev/iniconfig

None

python/mypy

Optional static typing for Python

pyupio/safety

Safety checks Python dependencies for known security vulnerabilities and suggests the proper remediations for vulnerabilities detected.

pyutils/line_profiler

Line-by-line profiling for Python

rubik/radon

Various code metrics for Python code

spulec/freezegun

Let your Python tests travel through time

sqlfluff/sqlfluff

A modular SQL linter and auto-formatter with support for multiple dialects and templated code.

Data Parsing and Transformation

alecthomas/voluptuous

CONTRIBUTIONS ONLY: Voluptuous, despite the name, is a Python data validation library.

andialbrecht/sqlparse

A non-validating SQL parser module for Python

buriy/python-readability

fast python port of arc90’s readability tool, updated to match latest readability.js!

burnash/gspread

Google Sheets Python API

chardet/chardet

Python character encoding detector

cloudpipe/cloudpickle

Extended pickling support for Python objects

dask/dask

Parallel computing with task scheduling

datamade/usaddress

:us: a python library for parsing unstructured United States address strings into address components

davidhalter/parso

A Python Parser

erikrose/parsimonious

The fastest pure-Python PEG parser I can muster

facelessuser/soupsieve

A modern CSS selector implementation for BeautifulSoup

gawel/pyquery

A jquery-like library for python

google/textfsm

Python module for parsing semi-structured text into python tables.

gruns/furl

�� URL parsing and manipulation made easy.

gweis/isodate

ISO 8601 date/time parser

hukkin/tomli

A lil’ TOML parser

jawah/charset_normalizer

Truly universal encoding detector in pure Python

john-kurkowski/tldextract

Accurately separates a URL’s subdomain, domain, and public suffix, using the Public Suffix List (PSL).

joke2k/faker

Faker is a Python package that generates fake data for you.

jsvine/pdfplumber

Plumb a PDF for detailed information about each char, rectangle, line, et cetera — and easily extract text and tables.

kayak/pypika

PyPika is a python SQL query builder that exposes the full richness of the SQL language using a syntax that reflects the resulting query. PyPika excels at all sorts of SQL queries but is especially useful for data analysis.

keleshev/schema

Schema validation just got Pythonic

kennethreitz/records

SQL for Humans™

kurtmckee/feedparser

Parse feeds in Python

lepture/mistune

A fast yet powerful Python Markdown parser with renderers and plugins.

madzak/python-json-logger

Json Formatter for the standard python logger

mahmoud/glom

☄️ Python’s nested data operator (and CLI), for all your declarative restructuring needs. Got data? Glom it! ☄️

marshmallow-code/marshmallow

A lightweight library for converting complex objects to and from simple Python datatypes.

martinblech/xmltodict

Python module that makes working with XML feel like you are working with JSON

matthewwithanm/python-markdownify

Convert HTML to Markdown

mewwts/addict

The Python Dict that’s better than heroin.

mido/mido

MIDI Objects for Python

modin-project/modin

Modin: Scale your Pandas workflows by changing a single line of code

mozilla/bleach

Bleach is an allowed-list-based HTML sanitizing library that escapes or strips markup and attributes

msiemens/tinydb

TinyDB is a lightweight document oriented database optimized for your happiness :)

pandas-dev/pandas

Flexible and powerful data analysis / manipulation library for Python, providing labeled data structures similar to R data.frame objects, statistical functions, and much more

pdfminer/pdfminer.six

Community maintained fork of pdfminer - we fathom PDF

pudo/dataset

Easy-to-use data handling for SQL data stores with support for implicit table creation, bulk loading, and transactions.

pydantic/pydantic

Data validation using Python type hints

pydata/patsy

Describing statistical models in Python using symbolic formulas

pydicom/pydicom

Read, modify and write DICOM files with python code

pygments/pygments

Pygments is a generic syntax highlighter written in Python

pyparsing/pyparsing

Python library for creating PEG parsers

python-jsonschema/jsonschema

An implementation of the JSON Schema specification for Python

python-openxml/python-docx

Create and modify Word documents with Python

r1chardj0n3s/parse

Parse strings using a specification based on the Python format() syntax.

scanny/python-pptx

Create Open XML PowerPoint documents in Python

scrapy/scrapy

Scrapy, a fast high-level web crawling & scraping framework for Python.

seperman/deepdiff

DeepDiff: Deep Difference and search of any Python object/data. DeepHash: Hash of any object based on its contents. Delta: Use deltas to reconstruct objects by adding deltas together.

sloria/environs

simplified environment variable parsing

sunpy/sunpy

SunPy - Python for Solar Physics

tkrajina/gpxpy

gpx-py is a python GPX parser. GPX (GPS eXchange Format) is an XML based file format for GPS tracks.

tobymao/sqlglot

Python SQL Parser and Transpiler

un33k/python-slugify

Returns unicode slugs

Machine Learning and AI

facebookresearch/fvcore

Collection of common code that’s shared among different research projects in FAIR computer vision team.

facebookresearch/hydra

Hydra is a framework for elegantly configuring complex applications

HIPS/autograd

Efficiently computes derivatives of NumPy code.

iterative/dvc

�� Data Versioning and ML Experiments

jaraco/inflect

Correctly generate plurals, ordinals, indefinite articles; convert numbers to words

life4/textdistance

�� Compute distance between sequences. 30+ algorithms, pure python implementation, common interface, optional external libs usage.

luozhouyang/python-string-similarity

A library implementing different string similarity and distance measures using Python.

Mimino666/langdetect

Port of Google’s language-detection library to Python.

mozillazg/python-pinyin

汉字转拼音(pypinyin)

pndurette/gTTS

Python library and CLI tool to interface with Google Translate’s text-to-speech API

Project-MONAI/MONAI

AI Toolkit for Healthcare Imaging

seatgeek/thefuzz

Fuzzy String Matching in Python

vi3k6i5/flashtext

Extract Keywords from sentence or Replace keywords in sentences.

System Tools and Protocols

agronholm/exceptiongroup

Backport of PEP 654 (exception groups)

aio-libs/async-timeout

asyncio-compatible timeout class

arrow-py/arrow

�� Better dates & times for Python

borntyping/python-colorlog

A colored formatter for the python logging module

cantools/cantools

CAN bus tools.

conan-io/conan

Conan - The open-source C and C++ package manager

cookiecutter/cookiecutter

A cross-platform command-line utility that creates projects from cookiecutters (project templates), e.g. Python package projects, C projects.

dbader/schedule

Python job scheduling for humans.

gruns/icecream

�� Never use print() to debug again.

jd/tenacity

Retrying library for Python

mahmoud/boltons

�� Like builtins, but boltons. 250+ constructs, recipes, and snippets which extend (and rely on nothing but) the Python standard library. Nothing like Michael Bolton.

oauthlib/oauthlib

A generic, spec-compliant, thorough implementation of the OAuth request-signing logic

pallets/click

Python composable command line interface toolkit

paramiko/paramiko

The leading native Python SSHv2 protocol library.

pexpect/ptyprocess

Run a subprocess in a pseudo terminal

pyasn1/pyasn1

Generic ASN.1 library for Python

pyca/pyopenssl

A Python wrapper around the OpenSSL library

python-hyper/h11

A pure-Python, bring-your-own-I/O implementation of HTTP/1.1

python-trio/trio

Trio – a friendly Python library for async concurrency and I/O

rustedpy/result

NOT MAINTAINED - A simple Rust like Result type for Python 3. Fully type annotated.

termcolor/termcolor

ANSI color formatting for output in terminal

theskumar/python-dotenv

Reads key-value pairs from a .env file and can set them as environment variables. It helps in developing applications following the 12-factor principles.

tox-dev/pipdeptree

A command line utility to display dependency tree of the installed Python packages

Visualization and Presentation

amueller/word_cloud

A little word cloud generator in Python

lincolnloop/python-qrcode

Python QR Code image generator

prettytable/prettytable

Display tabular data in a visually appealing ASCII table format

pwaller/pyfiglet

An implementation of figlet written in Python

rsalmei/alive-progress

A new kind of Progress Bar, with real-time throughput, ETA, and very cool animations!

weaveworks/grafanalib

Python library for building Grafana dashboards

Web and API Development

Cog-Creators/Red-DiscordBot

A multi-function Discord bot

Knio/dominate

Dominate is a Python library for creating and manipulating HTML documents using an elegant DOM API. It allows you to write HTML pages in pure Python very concisely, which eliminate the need to learn another template language, and to take advantage of the more powerful features of Python.

alanjds/drf-nested-routers

Nested Routers for Django Rest Framework

benoitc/gunicorn

gunicorn ’Green Unicorn’ is a WSGI HTTP Server for UNIX, fast clients and sleepy applications.

bottlepy/bottle

bottle.py is a fast and simple micro-framework for python web-applications.

django-money/django-money

Money fields for Django forms and models.

django/channels

Developer-friendly asynchrony for Django

django/daphne

Django Channels HTTP/WebSocket server

encode/starlette

The little ASGI framework that shines. ��

getnikola/nikola

A static website and blog generator

graphql-python/graphene

GraphQL framework for Python

marshmallow-code/apispec

A pluggable API specification generator. Currently supports the OpenAPI Specification (f.k.a. the Swagger specification)..

marshmallow-code/webargs

A friendly library for parsing HTTP request arguments, with built-in support for popular web frameworks, including Flask, Django, Bottle, Tornado, Pyramid, webapp2, Falcon, and aiohttp.

pallets/jinja

A very fast and expressive template engine.

pallets/markupsafe

Safely add untrusted strings to HTML/XML markup.

tornadoweb/tornado

Tornado is a Python web framework and asynchronous networking library, originally developed at FriendFeed.

tweepy/tweepy

Twitter for Python!

### C.1 Bug Generation Statistics

We provide extensive details about different aspects of each of the bug generation strategies, including the yield rates, labor/monetary costs, and dataset characterizations.

Yield rates.
In Table 10, we provide the yield rates for each bug generation method across all repositories in SWE-smith.
In general, we find that the PR Mirroring has the lowest yield rate at 13.1813.18% (although this rate is somewhat higher than SWE-bench’s yield rate of 2294/93139=2.462294/93139=2.46%).
For using LMs to generate bugs, modifying functions to introduce bugs intentionally has a higher yield than asking LMs to perform a best-effort rewrite.
The efficacy of Procedural Modifications varies by strategy.
For instance, shuffling the functions declared in a class only breaks existing test(s) 1.931.93% of the time, but inverting a conditional will lead to a task instance for 47.0447.04% of modifications.
Finally, combining bug patches has an extremely high yield rate - this is to be expected because we only attempt to combine bug patches that have been validated as usable task instances breaking 1+1+ tests.

Strategy
# Repos
# Candidates
# Instances
Yield Rate

Combine (file)
124
6020
5865
97.43%

Combine (module)
65
4396
4227
96.16%

LM (Modify)
108
31950
17887
55.98%

LM (Rewrite)
128
11908
4173
35.04%

PR Mirroring
108
6934
2344
33.8%

Procedural (Class Rm Base)
103
1401
463
33.05%

Procedural (Class Rm Funcs)
103
2506
1180
47.09%

Procedural (Class Shuffle Funcs)
103
2504
47
1.88%

Procedural (Ctrl Invert If)
105
4695
2321
49.44%

Procedural (Ctrl Shuffle)
104
9055
4015
44.34%

Procedural (Op Break Chains)
71
747
225
30.12%

Procedural (Op Change Const)
77
723
257
35.55%

Procedural (Op Change)
81
1507
450
29.86%

Procedural (Op Swap)
87
2141
483
22.56%

Procedural (Remove Assign)
121
5470
2661
48.65%

Procedural (Remove Cond)
120
5288
2311
43.7%

Procedural (Remove Loop)
110
1945
860
44.22%

Procedural (Remove Wrapper)
80
884
368
41.63%

All
129
100074
50137
50.1%

Table 10:
Yield rates for different bug generation strategies covered in Section B.
We show the number of repositories that each strategy was run on, the number of bug candidates generated by each strategy, and the number of instances, or the number of candidates that were validated to have 1+1+ Fail to Pass test.
The yield rate for

The number of repositories captured by each bug generation technique varies due to each strategy’s specific preconditions, which at times may not be effective for some repositories.
For instance, the Procedural (Class *) set of methods only mutates Python classes.
This strategy is fruitless for the minority of SWE-smith repositories that do not define any classes.
The Procedural (Op Break Chains) method randomly removes operations and operands from expressions with two or more operations (e.g. a+b+c→a+ba+b+c\rightarrow a+b) — such expressions are not always present in SWE-smith repositories.

The collective yield rate across SWE-smith’s bug generation strategies is significantly higher than SWE-bench’s collection strategy.

Yield Rate
# of Repositories

00-2525%
1010

2525-5050%
3131

5050-7575%
6060

7575-100100%
2727

Table 11:
Yield rates for different repositories represented in SWE-smith.

The yield rate also varies with respect to the repository it is being applied to.
We provide a summary of yield rates by repository in Table 11.
We generally observe that lower test coverage correlates with a lower yield rate.

Dataset characterizations.
In Table 12, we provide statistics about the validated task instances produced by different bug generation strategies.
Our work’s LM-based strategies rewrite one function in one file.
Procedural modifications will also only change one file, but depending on the strategy, 1+1+ functions or classes may be changed.
Combining multiple patches from the same file always produces a patch with 2+2+ functions edited.
Combining across modules produces a patch with 2+2+ files edited.
The targeted nature of each of the bug creation strategies is reflected in the typical number of functions and files that the bugs produced by each strategy edits.

Strategy
# Instances
# F2P
Δ\Delta Lines
Δ\Delta Functions
Δ\Delta Files

Combine
10092
15 (5-48)
19 (12-36)
2 (2-3)
1 (1-2)

LM
22060
4 (1-17)
6 (3-15)
1 (1-1)
1 (1-1)

PR Mirroring
2344
3 (1-14)
20 (8-55)
2 (2-4)
1 (1-2)

Procedural
15641
7 (2-32)
7 (5-15)
1 (1-1)
1 (1-1)

Table 12: Statistics for attributes of a SWE-smith task instance across different bug generation strategies, reported as median (IQR), where IQR is the inter-quartile range (25th–75th percentile).

In Figure 17, we show the distributions for different attributes of SWE-smith compared to other SWE-bench style datasets.
Compared to prior works, there is a much higher proportion of task instances with more than one Fail-to-Pass test.
For any one repository, we find that SWE-smith task instances collectively cause failures for a much higher percentage of the testing suit than other datasets; a potential benefit of this is that training on SWE-smith based trajectories may expose models to a much broader set of functionalities in a codebase.
The number of lines and files edited by SWE-smith task instances is highly similar to the trend lines for SWE-bench Verified.

Figure 17:
Comparison of cumulative distributions for Fail-to-Pass tests along with the lines and files edited by the gold patch across SWE-smith and four SWE-bench style datasets.

We note that unlike other datasets, the trend line of SWE-smith task instances is “adjustable”.
In other words, the Figure 17 distributions are a capture of the task instances provided in this release of SWE-smith.
However, because of SWE-smith’s flexible bug creation techniques, the distribution can be “shaped” if needed.
For instance, generating more task instances using the bug patch combination method would shift all three curves in Figure 17.
We make this point to highlight the fact that the attributes of SWE-bench task instances are, in a sense, constrained by real world software development behavior.
On the other hand, SWE-smith can be used to break tests and code that may not be reflected at all in any existing pull request.
In this sense, we argue that LMs trained on SWE-smith have better “exposure” to a codebase compared to exclusively training on pull requests.

Continuation of scaling execution environments.
The validation and evaluation procedures for SWE-smith deviate slightly from SWE-bench’s harnesses.
The main reasons for these differences can largely be attributed to the granularity of installation specifications.
In SWE-bench, each task instance corresponds to a unique base commit, with additional version and environment_setup_commit keys needed as indirection for mapping an instance to the correct set of installation and testing instructions.
Across time, the continuous evolution of a repository and its dependencies make for an incredibly high degree of variability in how a repository should be installed correctly.
To solve this variability, the community has resorted to creating an image per task instance, as done in Chowdhury et al. (2024).
Therefore, for 22942294 SWE-bench task instances, there are 22942294 unique Docker images, each at a size of at least several gigabytes (∼5\sim 5-66 GBs).

On the other hand, the simplicity and scalability of SWE-smith’s design allows one to support many task instances with comparatively much fewer Docker images.
As mentioned above, installation and testing procedures are (repository, commit) specific.
Therefore, when bugs are generated from each (repository, commit), all bugs can be reproduced and tested successfully from the same Docker image.
In other words, if I generate 100100 bugs for a repository at some commit, instead of 100100 Docker images, only a single Docker image is required to run inference on any of the 100100 task instances.

This design is what enables SWE-smith to be significantly more space-efficient than SWE-bench.
Based on the publicly released images, for SWE-bench’s 22942294 task instances, 1.21.2 TBs of storage are required to download all Docker images locally.
for SWE-bench Multimodal’s 517517 task instances, 1.21.2 TBs are required.
The higher per-instance Docker image size for SWE-bench Multimodal is due to how JavaScript dependency management tools (e.g. npm) require more storage compared to equivalent Python infrastructure (e.g. pypi).
Pan et al. (2024) states that each image for the 24382438 instances an average of 2.62.6GB, totaling 6 TB of storage total.
Such a storage requirement can be a significant barrier for academic practitioners.

On the other hand, with more than 2020x the number of bugs, SWE-smith requires only 125125 Docker images total, corresponding to the number of unique (repository, commit) pairs (in this work, for each repository, we only determine installation and test specifications for one commit).
The 125125 images require a total of 290.54290.54 GBs.
In summary, compared to SWE-bench’s task collection strategy, SWE-smith’s design makes it easier to not only create task instances, but also train on them as well.

### C.2 Case Study: SWE-bench & SWE-smith

To better understand the differences between the SWE-bench and SWE-smith collection strategies, we perform SWE-smith collection on the pallets/flask GitHub repository, one of the 1212 test split repositories from the original SWE-bench benchmark.
We review the steps covered in Section 2.1 applied to pallets/flask in detail.
First, we defined the installation and testing specifications for the pallets/flask repository at commit bc09840.
Next, we apply the LM modification bug generation strategy to this version of the repository, generating 267267 unique bugs.

We observe several differences.
First, the SWE-smith collection strategy yields a much higher number of bugs outright.
From SWE-bench, 1111 task instances are from the pallets/flask repository.
The task instances were originally filtered from 24342434 pull requests (PRs), with 107107 satisfying SWE-bench’s filtering criteria of (1) being linked to one or more issues and (2) featuring 1+ new tests.
Out of these 107107, the 1111 (0.450.45% of 24342434) task instances represent the proportion of PRs that execution environments could be successfully constructed for.
On the other hand, running the function-level rewriting strategy for bug generation originally yielded 402402 candidates, of which 267267 were determined to be valid task instances.

Second, SWE-smith requires significantly less human effort while only incurring minor costs.
Collecting the 1111 pallets/flask task instances (steps include scraping PRs, determining repository versions across time, defining version-specific installation/test specifications, running execution-based validation multiple times) took an estimated 3838 hours worth of human labor.
On the contrary, defining installation and testing specifications for the latest commit of pallets/flasks took 1010 minutes.
The subsequent function-level rewriting strategy for bugs took 2323 minutes to run, incurring a total cost of just $2.472.47 (∼\sim$0.006130.00613 per instance).
The final execution-based validation step that filters out 402−267=135402-267=135 unqualified bug candidates ran in 1414 minutes.
Since both the bug and problem statement generation strategies are repository agnostic, no additional human intervention is necessary for these steps.
Head to head, per instance for the pallets/flask repository, SWE-bench style collection requires 38×60/11=207.2738\times 60/11=207.27 minutes compared to 0.1760.176 minutes (∼10.6\sim 10.6 seconds) and $0.006130.00613 in API costs using SWE-smith.

Third, collectively, SWE-smith task instances break a significantly larger proportion of existing tests in a codebase.
We define “bug coverage” as the proportion of tests broken by 11+ instance across all task instances.
For the SWE-bench split of pallets/flask, there are 207207 unique tests across all 1111 instances.
Of these 207207 tests, 1515 are broken by 11+ instance, corresponding to a bug coverage rate of 7.257.25%.
For the SWE-smith split of pallets/flask, there are 474474 unique tests across 267267 instances.
The larger amount of tests is due to increased test coverage in the pallets/flask repository as of Nov. 28, 2024 (when SWE-smith was collected) compared to June 2023 (when SWE-bench was collected).
Of these 474474 tests, 422422 are broken by 11+ instance, a bug coverage rate of 89.0389.03%.
We attribute the significant difference to a consistent tendency in real world open source software development workflows, that is, the minority of tests are introduced to capture existing, errant behavior in the repository.
The significant majority of tests are committed alongside working code, ensuring that already correct behavior is upheld.
Well-maintained repositories will typically not merge commits that cause such tests to fail.
This results in a large number of tests where few to no commits correspond to those tests’ failures.

Finally, SWE-smith does not yield instances appropriate for evaluation.
The SWE-smith pipeline as presented does not produce hidden tests, a crucial difference that makes SWE-bench more suitable for evaluation.
Consequently, when expert trajectories are generated, the Fail-to-Pass tests are present in the repository at inference time.
Furthermore, our issue generation strategy does not include checks for known problems such as underspecified text descriptions or solution leakage (Chowdhury et al., 2024).
Simple amendments could make SWE-smith task instances suitable for evaluation, such as deleting Fail-to-Pass test functions or files along with a validation procedure around the ambiguity and leakage of the issue text.
Finally, thorough analyses of how faithful SWE-smith task instances are to real world issues and PRs would be necessary to justify synthetic bugs for evaluation.

## Appendix D Issue Generation

We cover the four issue generation strategies we experiment with to determine issue text’s effect on how solvable a SWE-smith instance is along with the trajectory’s value as a training data point.

Generated with LM.
We prompt an LM with a randomly selected SWE-bench Verified problem statement, the bug patch, list of Fail-to-Pass tests, source code for one Fail-to-Pass test, and the execution logs of running all the Fail-to-Pass tests.
We ask the LM to generate an issue that describes the bug conveyed in the patch in the style of the SWE-bench Verified demonstration.
Figure D shows the system prompt for this strategy.

Fixed issue templates. We create a set of 77 pre-defined issue templates, listed in Table 13.
Each template uses information from the bug patch or Fail-to-Pass tests associated with every task instance.
Given a dataset of task instances, we randomly select one of the templates to use as the problem statement according to the probabilities listed in Table 13.
The reason we assign the highest likelihood for the prompt that provides all four categories of information (bug type, files changed, functions changed, Fail-to-Pass tests) is to ensure that a higher proportion of task instances are well-specified.

Template
Prob.
Information Provided

Basic
0.050.05
None

Files
0.10.1
States which file(s) have bug(s).

Funcs
0.150.15
States which file(s) and func(s) have bug(s).

Tests
0.10.1
States that some tests are failing.

F2P Tests
0.10.1
States which tests are failing.

Bug Type
0.050.05
States failure type.

Bug Type + Files
0.150.15
States failure type and which file(s) have bug(s)

Bug Type + Files
0.150.15
States failure type, which file(s) have bug(s),

   + Test

and a random F2P test.

Bug Type + Files
0.150.15
States failure type, which file(s) and func(s)

   + Funcs + Test

have bug(s), and a random F2P test.

Table 13:
List of issue text templates we use to generate problem statements.
Across all templates, four types of information are included — the files with bugs, functions with bugs, Fail-to-Pass test(s), and the type of bug.
Templates that offer less information are generally assigned a lower probability.

Fail-to-Pass test code and execution logs. Another approach is showing the source code and test execution logs for a randomly selected Fail-to-Pass test.
This approach is motivated by the lack of reproduction code or expected/actual behavior of code communicated with fixed issue templates.
We show code and execution logs only for a single Fail-to-Pass test; if a task instance has more than one Fail-to-Pass test, we do not disclose remaining tests.

Original issue text.
This strategy works exclusively for some task instances generated using PR Mirroring.
If a PR is successfully mirrored, we use the text from the associated issues as the problem statement, exactly as done in SWE-bench.
Of the 23452345 task instances represented in SWE-smith mirrored from real-world PRs, 708708 or 30.1930.19% of these have one or more associated GitHub issue(s) to create a SWE-bench style problem statement.

Figure 18:
System prompt provided to an LM to generate an issue based off the bug patch and testing information of a task instance along with a demonstration problem statement randomly selected from SWE-bench Verified.

## Appendix E Difficulty Rating

We train a model that labels a task with one of three difficulty labels: <15<15 minutes (easy), 1515 minutes - 11 hour (medium), and 11+ hour (hard).
This model allows us to quantify the difficulty of individual task instances and, in aggregate, the difficulty of entire datasets.

To train this model, we use 16991699 annotations from  Chowdhury et al. (2024).
In their work towards curating SWE-bench Verified, a subset of 16991699 SWE-bench task instances were labeled with four difficulty levels: <15<15 min, 1515 min - 11 hr, 11-44 hrs, and 44+ hrs.
Generally, three annotators were assigned to each instance, and the difficulty annotations were ensembled by taking the majority choice for a sample, or the median if there is no majority.
The distribution of annotated difficulties, from easiest to hardest, is 24.524.5%, 53.553.5%, 19.419.4%, and 2.82.8%.

Because there are very few samples in the 44+ hr category, we reclassify the 11-44 hr and 44+ hr instances into a single 11+ hr category.
Next, we create corresponding train and test datasets at a 8080/2020% split, randomly shuffling the instances while ensuring the train and test distributions do not deviate significantly from the original.
An instance’s problem statement and solution patch are provided as input, and one of the three difficulty labels serves as the target output.
We perform LoRA fine-tuning (Hu et al., 2021) on a Qwen 2.5 32B Instruct model using the Unsloth (Daniel Han & team, 2023) library.
The model achieves an accuracy of 75.375.3% on the test set.
All errant predictions are off by one; in other words, the model never predicted <15<15 min when the label was 11+ hr, and vise versa.

Using this model, we can grade the difficulty of a SWE-smith instance once the bug patch and corresponding issue text have been created.
To provide a succinct summary of difficulty for a dataset of SWE-bench style task instances, we propose a “difficulty score” metric.
Each label corresponds to a numeric difficulty score of 11, 55, and 99, from easiest to hardest.
The difficulty score is therefore the average difficulty score across all task instances.

Figure 19:
Distribution of task instance difficulty (easy/medium/hard) for existing SWE-bench style datasets (left 55 bars) and SWE-smith (right 55 bars), assessed by our difficulty rating model.
The average difficulty score for each dataset is listed above each bar.
For SWE-smith, per bug strategy, we sample 10001000 task instances with LM generated issue text.

Dataset
# Instances
Score
easy
med
hard

SWE-bench
22942294
5.0145.014
438438
14081408
446446

   Lite
300300
3.8933.893
9393
197197
1010

   Verified
500500
3.9603.960
173173
284284
4343

SWE-bench Multimodal
510510
6.0366.036
5555
265265
186186

SWE-gym
24382438
5.6255.625
288288
14561456
664664

   Lite
230230
3.8903.890
6767
156156
44

SWE-smith (LM Modify)
10001000
3.3043.304
441441
542542
1717

SWE-smith (LM Rewrite)
10001000
5.2725.272
6868
796796
136136

SWE-smith (Procedural)
10001000
3.5963.596
374374
603603
2323

SWE-smith (PR Mirror)
10001000
4.8764.876
206206
619619
175175

SWE-smith (Combine)
10001000
5.7205.720
5252
716716
232232

Table 14:
The score is averaged over all task instances, where easy/med/hard corresponds to 11/55/99.
For SWE-smith, we sample 10001000 task instances per bug strategy.

Figure 19 summarizes our findings for difficulties across different SWE-bench style datasets.
We provide a more thorough rundown of task instances per difficulty level in Table 14.
We find that different SWE-smith bug generation methods yield different levels of difficulty.
LM Modify are consistently rated to be easy - from several manual spot checks, we notice that while the prompt for LM Modify provides several examples of types of bugs and does not name specific issues to create, the large majority of bugs created by this strategy are simple variable assignment mistakes (e.g. a=a; b=b is changed to a=b; b=a).
An open-ended prompt like ours does not actually yield high diversity in terms of mistakes created.
Procedural modifications are, as expected, the next easiest, as the types of bugs created by this strategy are finite.
