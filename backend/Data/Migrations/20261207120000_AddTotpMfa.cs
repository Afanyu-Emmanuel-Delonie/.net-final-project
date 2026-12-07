using backend.Data;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Data.Migrations;

public partial class AddTotpMfa : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(name: "TotpSecretEncrypted", table: "AspNetUsers", type: "nvarchar(max)", nullable: true);
        migrationBuilder.AddColumn<bool>(name: "TotpEnabled", table: "AspNetUsers", type: "bit", nullable: false, defaultValue: false);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "TotpSecretEncrypted", table: "AspNetUsers");
        migrationBuilder.DropColumn(name: "TotpEnabled", table: "AspNetUsers");
    }
}
