{
  description = "Newtab";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
    in
    {
      devShells.${system}.default = pkgs.mkShellNoCC {
        name = "Newtab";

        packages = with pkgs; [
          biome
          web-ext
          nodejs
          htmlhint
          typescript
          typescript-language-server
        ];
      };
    };
}
