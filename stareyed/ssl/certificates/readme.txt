process for renewing ssl certificates every 90 days
	1. download zip from zerossl
	2. zip contains 3 files
		certificate.crt
		ca_bundle.crt
		private.key
	3. for nginx, have to bundle the 2 .crt files into one and rename them as follows
		cat certificate.crt ca_bundle.crt >> stareyed.store.crt
		cp private.key stareyed.store.key
	4. upload crt and key to hostinger via ftp - 
		sftp://root@82..180.132.28
		go to "/etc/nginx/ssl-certificates" explicitly in the "remote site" prompt under filezilla 
		stareyed.store.crt
		stareyed.store.key
	5. test the installation using the tools on zerossl's website
	