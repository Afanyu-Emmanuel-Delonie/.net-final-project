using System.Security.Claims;

namespace backend.Services.Auth;

public class CurrentUserService : ICurrentUserService
{
    private readonly ClaimsPrincipal? _user;

    public CurrentUserService(IHttpContextAccessor accessor)
    {
        _user = accessor.HttpContext?.User;
    }

    public bool IsAuthenticated => _user?.Identity?.IsAuthenticated ?? false;

    public Guid? UserId
    {
        get
        {
            var value = _user?.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }

    public string? Email => _user?.FindFirstValue(ClaimTypes.Email);

    public string? Role => _user?.FindFirstValue(ClaimTypes.Role);

    public Guid? ClubId
    {
        get
        {
            var value = _user?.FindFirstValue("clubId");
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }

    public Guid? RefereeId
    {
        get
        {
            var value = _user?.FindFirstValue("refereeId");
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }
}
