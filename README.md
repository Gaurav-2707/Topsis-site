# Topsis-site

## Introduction

Topsis-site is a web-based application that implements the TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) method for multi-criteria decision making. It allows users to input datasets, assign weights and impacts to criteria, and compute a ranked list of alternatives. The project is suitable for academic, research, or practical decision support scenarios.

## Features

- Upload datasets in CSV format for analysis.
- Assign custom weights and impacts to each criterion.
- Automatic normalization and calculation using the TOPSIS algorithm.
- Download results as a CSV file.
- User-friendly web interface for seamless interaction.
- Error handling for invalid or missing inputs.
- Clear display of ranked alternatives and scores.

## Requirements

To run Topsis-site locally or on a server, ensure the following are installed:

- Python 3.7 or higher
- pip (Python package manager)
- Flask (for the web server)
- pandas (for data manipulation)
- numpy (for numerical calculations)
- A modern web browser (for frontend interaction)

## Installation

Follow these steps to set up Topsis-site:

1. Clone the repository:
   ```bash
   git clone https://github.com/Gaurav-2707/Topsis-site.git
   cd Topsis-site
   ```

2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv env
   source env/bin/activate  # On Windows: env\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask development server:
   ```bash
   python app.py
   ```

5. Open your browser and navigate to `http://localhost:5000`.

## Usage

Using Topsis-site is straightforward:

- On the homepage, upload your CSV file containing the dataset.
- Enter the weights (comma-separated) corresponding to each criterion.
- Enter the impacts (comma-separated, using `+` for positive or `-` for negative impact) for the criteria.
- Click 'Submit' to process the data.
- View the results table showing the TOPSIS scores and the final ranking for each alternative.
- Optionally, download the result as a CSV file for offline analysis.

### Example CSV Input

| Alternative | Criterion1 | Criterion2 | Criterion3 |
|-------------|------------|------------|------------|
| Option A    | 100        | 0.5        | 200        |
| Option B    | 80         | 0.8        | 180        |
| Option C    | 90         | 0.6        | 220        |

### Example Weights and Impacts

- Weights: `0.5,0.3,0.2`
- Impacts: `+,+,-`

## Configuration

Topsis-site can be customized through the following options:

- **Port Selection:** By default, the app runs on port 5000. You can change this in `app.py` by modifying the `app.run()` call.
- **File Upload Limits:** Adjust the file size upload limit in the Flask configuration if handling large datasets.
- **Result Columns:** The output shows the original data, the TOPSIS score, and the rank. You can add or remove columns in the result template as needed.
- **Custom Themes:** Modify the HTML and CSS files in the `templates` and `static` folders to change the look and feel of the site.

---

## Data Flow Overview

Below is a flowchart showing the main data flow in Topsis-site:

```mermaid
flowchart TD
  A[User Uploads CSV File] --> B[Input Weights and Impacts]
  B --> C[Server Validates Input]
  C --> D[TOPSIS Calculation]
  D --> E[Show Results Table]
  E --> F[User Downloads Results as CSV]
```

---

## Troubleshooting

- Ensure your CSV is formatted correctly with headers.
- Weights and impacts must match the number of criteria columns.
- Review error messages for detailed guidance on input issues.

---

## Contributing

Pull requests, issue reports, and feature suggestions are welcome. Please fork the repository and submit a pull request with detailed information.

---

## License

This project uses an open-source license as specified in the repository. Please review the `LICENSE` file for details.

---

Enjoy using Topsis-site for efficient decision making!
