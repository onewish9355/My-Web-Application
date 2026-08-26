namespace HospitalDesktopApp;

public sealed class LoginForm : Form
{
    private readonly TextBox nameTextBox = new();
    private readonly TextBox phoneTextBox = new();
    private readonly Label errorLabel = new();

    public LoginForm()
    {
        Text = "Hospital Desktop Login";
        Width = 440;
        Height = 360;
        MinimumSize = new Size(440, 360);
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = false;

        var heading = new Label
        {
            Text = "Hospital booking desk",
            Dock = DockStyle.Top,
            Height = 58,
            Font = new Font("Segoe UI", 18, FontStyle.Bold),
            Padding = new Padding(28, 18, 0, 0)
        };

        var subtitle = new Label
        {
            Text = "Sign in to manage appointment requests",
            Dock = DockStyle.Top,
            Height = 38,
            Padding = new Padding(30, 2, 0, 0),
            ForeColor = Color.DimGray
        };

        var fields = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            Padding = new Padding(30, 14, 30, 20),
            ColumnCount = 1,
            RowCount = 6
        };
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 25));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 34));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 25));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 34));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 30));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 42));

        nameTextBox.Dock = DockStyle.Fill;
        nameTextBox.PlaceholderText = "Enter your full name";
        nameTextBox.TabIndex = 0;
        phoneTextBox.Dock = DockStyle.Fill;
        phoneTextBox.PlaceholderText = "Enter your phone number";
        phoneTextBox.TabIndex = 1;

        var loginButton = new Button
        {
            Text = "Log in",
            Dock = DockStyle.Fill,
            Height = 36,
            BackColor = Color.FromArgb(25, 95, 115),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            TabIndex = 2
        };
        loginButton.FlatAppearance.BorderSize = 0;
        loginButton.Click += LoginButton_Click;
        AcceptButton = loginButton;

        errorLabel.ForeColor = Color.Firebrick;
        errorLabel.AutoEllipsis = true;

        fields.Controls.Add(new Label { Text = "Full name", Dock = DockStyle.Fill }, 0, 0);
        fields.Controls.Add(nameTextBox, 0, 1);
        fields.Controls.Add(new Label { Text = "Phone number", Dock = DockStyle.Fill }, 0, 2);
        fields.Controls.Add(phoneTextBox, 0, 3);
        fields.Controls.Add(errorLabel, 0, 4);
        fields.Controls.Add(loginButton, 0, 5);

        Controls.Add(fields);
        Controls.Add(subtitle);
        Controls.Add(heading);
    }

    public string UserName => nameTextBox.Text.Trim();
    public string PhoneNumber => phoneTextBox.Text.Trim();

    private void LoginButton_Click(object? sender, EventArgs eventArgs)
    {
        if (string.IsNullOrWhiteSpace(UserName))
        {
            errorLabel.Text = "Please enter your full name.";
            nameTextBox.Focus();
            return;
        }

        if (string.IsNullOrWhiteSpace(PhoneNumber))
        {
            errorLabel.Text = "Please enter your phone number.";
            phoneTextBox.Focus();
            return;
        }

        errorLabel.Text = "";
        DialogResult = DialogResult.OK;
        Close();
    }
}