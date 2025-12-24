# To learn more about how to use Nix to configure your environment
# see: https://www.jetpack.io/devbox/docs/
{pkgs}: {
  # Installs all the packages from the Homebrew tap.
  # You can find the list of available packages here:
  # https://github.com/Homebrew/homebrew-core/tree/master/Formula
  packages = [
    pkgs.nodejs_20
  ];

  # A list of scripts that will be run when you start a dev shell
  shell.init_hook = ["npm install"];

  # Sets environment variables in your shell
  env = {};
}
