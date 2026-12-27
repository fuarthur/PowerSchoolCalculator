# PowerSchool PLUS

PowerSchool PLUS is a Chrome extension that enhances the PowerSchool student portal by providing additional features
such as grade calculation, dark mode, and more.

## Features

- Enable dark mode for a more comfortable browsing experience.
- View the GPA calculation separately on the overview page.
- Try assignment scores in a local preview. The reported grade and original scores stay visible.

## Installation

1. Download or clone this repository to your local machine.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable "Developer mode" in the top right corner.
4. Click "Load unpacked" and select the directory containing the downloaded repository.
5. The extension should now be installed and visible in the extensions list.

## Usage

Turn on **Show what-if grade estimates** in the popup and reload the assignment page. Double-click a score to try new points. Choose **Reset** to discard that edit. Reload to discard all edits.

The preview divides the points earned in each category by its total possible points. It applies each weight once and normalizes across graded categories. For example, two full-credit exams and one zero-credit homework assignment give 50% when the two categories have equal weight.

The starting weights are 40% for quarter exams, 20% for class and homework, 30% for tests and quizzes, and 10% for participation. Enter weights between 0 and 1. An entry of 0 excludes the category. The preview skips ungraded `--` scores and reports an unavailable estimate if it cannot calculate a percentage. School grading rules can differ.

The overview estimates an unweighted GPA using this extension's scale. It averages the available grades in each period, then averages the periods. Empty periods are excluded. A score of zero counts.

Run `node --test tests/*.test.js` to check both calculations with fictional scores. Open `tests/preview.html` locally to test editing and resetting scores with mock storage.

## Contributing

We welcome contributions and suggestions! If you have any ideas or find any issues, please feel free to open an issue or
submit a pull request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
