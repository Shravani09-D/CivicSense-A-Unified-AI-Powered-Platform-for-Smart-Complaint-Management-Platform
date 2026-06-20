using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StressIndex.Migrations
{
    /// <inheritdoc />
    public partial class AddAIFieldsToComplaint : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AISuggestions",
                table: "tblComplaint",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AdminNote",
                table: "tblComplaint",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IssueType",
                table: "tblComplaint",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RiskLevel",
                table: "tblComplaint",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AISuggestions",
                table: "tblComplaint");

            migrationBuilder.DropColumn(
                name: "AdminNote",
                table: "tblComplaint");

            migrationBuilder.DropColumn(
                name: "IssueType",
                table: "tblComplaint");

            migrationBuilder.DropColumn(
                name: "RiskLevel",
                table: "tblComplaint");
        }
    }
}
