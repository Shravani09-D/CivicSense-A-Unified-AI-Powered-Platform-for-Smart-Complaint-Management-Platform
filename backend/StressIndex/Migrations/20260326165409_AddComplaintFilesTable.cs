using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StressIndex.Migrations
{
    /// <inheritdoc />
    public partial class AddComplaintFilesTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "tblComplaintFile",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ComplaintId = table.Column<int>(type: "int", nullable: false),
                    FileName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FilePath = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FileType = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tblComplaintFile", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tblComplaintFile_tblComplaint_ComplaintId",
                        column: x => x.ComplaintId,
                        principalTable: "tblComplaint",
                        principalColumn: "ComplaintId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_tblComplaintFile_ComplaintId",
                table: "tblComplaintFile",
                column: "ComplaintId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "tblComplaintFile");
        }
    }
}
