import { execFile } from "node:child_process";
import { win32 } from "node:path";
import { promisify } from "node:util";

const execute = promisify(execFile);

export function getAssociationCommands(executable: string): string[][] {
  const classes = "HKCU\\Software\\Classes";
  const application = `${classes}\\Applications\\${win32.basename(executable)}`;
  const document = `${classes}\\JSONTableViewer.Document`;
  const command = `"${executable}" "%1"`;
  const value = (key: string, name: string | null, data: string) => [
    "add",
    key,
    ...(name === null ? ["/ve"] : ["/v", name]),
    "/t",
    "REG_SZ",
    "/d",
    data,
    "/f",
  ];
  return [
    value(application, "FriendlyAppName", "JSON Table Viewer"),
    value(`${application}\\SupportedTypes`, ".json", ""),
    value(`${application}\\shell\\open\\command`, null, command),
    value(document, null, "JSON document"),
    value(`${document}\\shell\\open\\command`, null, command),
    value(`${classes}\\.json\\OpenWithProgids`, "JSONTableViewer.Document", ""),
  ];
}

export async function registerWindowsFileAssociation(executable: string): Promise<void> {
  for (const args of getAssociationCommands(executable)) {
    await execute("reg.exe", args, { windowsHide: true });
  }
  await execute(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `$ErrorActionPreference = "Stop";
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices;
public static class FileAssociations {
  [DllImport("shell32.dll")]
  public static extern void SHChangeNotify(uint eventId, uint flags, IntPtr item1, IntPtr item2);
}';
$associationChanged = 0x08000000;
[FileAssociations]::SHChangeNotify($associationChanged, 0, [IntPtr]::Zero, [IntPtr]::Zero)`,
    ],
    { windowsHide: true },
  );
}
