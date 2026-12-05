# Federal seats redrawn, 2011 to 2024

Federal seats are redrawn every few years as people move. Five sets of boundaries covered the elections from 2010 to 2025. We put them all on one time slider, then laid each set over the next with 2021 Census people to see how many were drawn into a seat other than their old seat’s main successor, and where the people of abolished seats went. Drawn in [Plotlay](https://www.getplotlay.com). **Live version, with the video:** [getplotlay.com/showcase/federal-seats-redrawn](https://www.getplotlay.com/showcase/federal-seats-redrawn/)

![Column chart of the share of people drawn into a different federal seat at each new set of boundaries: 11.0% in 2016, 7.1% in 2018, 4.7% in 2021 and 7.5% in 2024, the last highlighted. Titled 1.9 million people were drawn into a different seat in 2024.](visuals/moved_16x9.jpg)

Australia’s federal electorates for every election from 2010 to 2025 on one time slider, and how many people each redistribution moved: 1.9 million (7.5%) were drawn into a different seat on the 2024 boundaries, when North Sydney and Higgins went and Bullwinkel arrived.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=federal-seats-redrawn&as=client)

| Figure | What |
|---|---|
| 1.9 million | people (7.5%) drawn into a different federal seat on the 2024 boundaries |
| 11.0% | on the 2016 boundaries, the most of the four redistributions; 4.7% in 2021 |
| 3 ways | North Sydney’s 168,000 people split: Bennelong 37.0%, Bradfield 31.7%, Warringah 31.3% |
| 47.6% | of the new seat of Bullwinkel’s people came from Hasluck |
| 5 sets | of boundaries for the six elections from 2010 to 2025, on one time slider |

## What's here

| File | What |
|---|---|
| [`data/au_ced2011__ced2016.csv`](data/au_ced2011__ced2016.csv) | 2011 against 2016 boundaries: each overlap with 2021 Census people in common |
| [`data/au_ced2016__ced2018.csv`](data/au_ced2016__ced2018.csv) | 2016 against 2018 |
| [`data/au_ced2018__ced2021.csv`](data/au_ced2018__ced2021.csv) | 2018 against 2021 |
| [`data/au_ced2021__ced2024.csv`](data/au_ced2021__ced2024.csv) | 2021 against 2024 |
| [`data/numbers.json`](data/numbers.json) | The figures quoted on the page: people moved by set and state, seats abolished and created and where their people went |
| [`scripts/02_numbers.py`](scripts/02_numbers.py) | Federal seats redrawn, 2011 to 2024: from the population-weighted overlaps between consecutive ABS electorate sets (electorates-common/overlaps.mjs: Plotlay's correspond engine, 2021 Census persons by SA1 at each SA1's middle), how many people found themselves in a seat of a different name at each new set, by state; the seats abolished and created (by name within a state); where the people of the abolished seats went and where the new seats' people came from. |
| [`scripts/03_project.mjs`](scripts/03_project.mjs) | The example project (templates/federal-seats-redrawn): the federal electorates for every election since 2010 on the time slider (Use boundaries, every_election), the 2021 seats compared with the 2024 ones by Plotlay's connector (compare_boundaries: the overlap pieces, population-weighted from the precomputed pair, 2021 Census people by SA1), and the charts of how many people were drawn into a different seat at each redistribution, by state, and where the people of North Sydney and Higgins went and Bullwinkel's came from (scripts/02_numbers.py, from overlaps made with the same engine, electorates-common/overlaps.mjs). |
| [`common/`](common) | The harness that runs Plotlay’s connector tools in Node against a Plotlay checkout, the chart renderer, and the population-weighted overlaps |
| [`visuals/`](visuals) | The charts and maps (JPEG, wide ones also SVG) and the video |

The CSVs load as they are into Power BI or pandas. The scripts run against a checkout of Plotlay (they use its engine and connector code) and the public boundary and data files it reads.

## Method

- **Every election on the slider.** One layer holds the federal electorates from the 2011, 2016, 2018, 2021 and 2024 ABS boundary sets, each shown from the first election its lines were used at until the next took over.
- **Drawn into a different seat.** Each pair of sets is overlapped and weighted by 2021 Census people counted where they live (each SA1 at its middle). Each old seat’s main successor is the new seat that took most of its people; everyone else in that old seat counts as drawn into a different seat. Renamed seats with the same people do not count.
- **By state.** The same share for each state’s people, at each set of boundaries.

## Read it carefully

- Every pair is weighted by the same 2021 Census people, so the figures say how much of today’s population each set of lines moved, not how many people lived there at the time.
- Drawn into a different seat is measured against each old seat’s main successor, so a seat that is renamed with the same people counts as unchanged, and a seat split evenly counts about half its people as moved.
- The 2016 set is ABS ASGS Volume 3 (2016) as used at the 2016 election; the 2018 set was used at the 2019 election, 2021 at 2022 and 2024 at 2025.

## Credits

Boundaries: Australian Bureau of Statistics, ASGS Volume 3 Commonwealth Electoral Divisions (2011, 2016, 2018) and ASGS Edition 3 Commonwealth Electoral Divisions (2021, 2024), CC BY 4.0; simplified and converted by Plotlay. People: ABS 2021 Census of Population and Housing, persons by SA1, CC BY 4.0. Overlaps computed by Plotlay. Map: Plotlay’s Quiet base map, © OpenStreetMap contributors (ODbL), tiles Protomaps.
