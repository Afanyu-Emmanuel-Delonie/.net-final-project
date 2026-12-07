ARG APP_VERSION=local
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG APP_VERSION=local
WORKDIR /src
COPY backend.csproj ./
RUN dotnet restore backend.csproj
COPY . ./
RUN dotnet publish backend.csproj -c Release -o /app/publish --no-restore -p:UseAppHost=false -p:Version=$APP_VERSION

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
ARG APP_VERSION=local
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
ENV APP_VERSION=$APP_VERSION
EXPOSE 8080
COPY --from=build /app/publish ./
ENTRYPOINT ["dotnet", "backend.dll"]
