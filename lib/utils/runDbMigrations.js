//
// runDbMigrations
// run the db migrations (using ab migration manager)
//
//
const shelljs = require("shelljs");
const logFormatter = require("./logFormatter");
const source = require("./source");
// const path = require("path");
/**
 * run the db migrations (using ab migration manager).
 * Note: expects the options.stack to be running with db conatiner.
 * @param {object} options
 */
module.exports = async function ({ stack, keepRunning, platform /*, tag */ }) {
   const cmd = platform === "podman" ? "podman" : "docker";
   const tag = "master"; // only have the master tag built currently
   const network = `${stack}_default`;
   const name = "run_db_migration_manager";
   const image = source.image("ab-migration-manager", tag);

   console.log("    ... pulling latest migration-manager");
   const platformFlag = source.platformFlag();
   await logFormatter.exec(`${cmd} image pull ${platformFlag} ${image}`);
   console.log("    ... performing migrations");
   await logFormatter.exec(
      `${cmd} run ${platformFlag} --env-file .env --network=${network} --name=${name} ${image} node app.js`
   );
   // cleanup migration manager
   shelljs.exec(`${cmd} stop ${name}`, { silent: true });
   shelljs.exec(`${cmd} rm ${name}`, { silent: true });

   if (!keepRunning) {
      console.log("... shutting down");
      shelljs.exec(`docker stack rm ${stack}`, { silent: true });
   }
};
