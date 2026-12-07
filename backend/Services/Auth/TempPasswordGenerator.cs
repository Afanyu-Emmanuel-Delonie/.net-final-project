using System.Security.Cryptography;

namespace backend.Services.Auth;

/// <summary>
/// Generates a temporary password that satisfies Identity's password policy by construction
/// (one guaranteed char from each required class). Shared by every place that provisions a
/// user with a server-generated password rather than a user-chosen one.
/// </summary>
public static class TempPasswordGenerator
{
    public static string Generate()
    {
        const string uppers = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        const string lowers = "abcdefghijkmnpqrstuvwxyz";
        const string digits = "23456789";
        const string symbols = "!@#$%^&*";
        const string all = uppers + lowers + digits + symbols;

        var required = new[]
        {
            uppers[RandomNumberGenerator.GetInt32(uppers.Length)],
            lowers[RandomNumberGenerator.GetInt32(lowers.Length)],
            digits[RandomNumberGenerator.GetInt32(digits.Length)],
            symbols[RandomNumberGenerator.GetInt32(symbols.Length)],
        };

        const int length = 12;
        var rest = new char[length - required.Length];
        for (var i = 0; i < rest.Length; i++)
        {
            rest[i] = all[RandomNumberGenerator.GetInt32(all.Length)];
        }

        var combined = required.Concat(rest).ToArray();
        // Shuffle (Fisher-Yates) so the required chars aren't always in the same positions.
        for (var i = combined.Length - 1; i > 0; i--)
        {
            var j = RandomNumberGenerator.GetInt32(i + 1);
            (combined[i], combined[j]) = (combined[j], combined[i]);
        }

        return new string(combined);
    }
}
